import { readdirSync, readFileSync, existsSync } from 'fs'
import path from 'path'
import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { PrismaClient } from '@prisma/client'
import { stalePlanRetryExtension, type ExtendedPrismaClient } from '@/lib/db/prisma'
import { buildBackupSql, quoteIdent } from './dump'
// Two splitters on purpose. splitSqlStatements is the backup format's own and is
// used below on the CORE init migration, which is written in the same constrained
// SQL the format emits (no dollar-quoting) - so applying it there exercises the
// real restore path. splitMigrationStatements is for MODULE migrations, which are
// not so constrained. See lib/backup/migration-sql.ts.
import { restoreDatabaseFromSql, splitSqlStatements } from './restore'
import { splitMigrationStatements } from './migration-sql'
import { encryptSecret } from '@/lib/crypto/secrets'
import {
  vpsConfigFromEnv,
  createTestRole,
  createTestDatabase,
  dropTestDatabase,
  dropTestRole,
  dropStaleTestObjects,
  type VpsConfig,
  type TestRole,
  type TestDatabase,
} from './vps-database'

// The only test that actually proves a backup restores.
//
// Unit tests only cover the cases somebody thought of, and the bug that started
// all this (a jsonb column holding a JSON array, written as a SQL array literal)
// was precisely a case nobody thought of. So: build a real database from the core
// schema, seed it with the exact awkward shapes, dump it, restore the dump into a
// second real database, and compare every table byte for byte.
//
// It provisions its OWN throwaway databases on the self-hosted Postgres VPS (core
// schema only, synthetic data, dropped whole afterwards, plus a sweep for anything
// a crashed run left behind), so it never depends on or touches any real database -
// the live site's database sits on the same server and is never named, opened or
// altered. Skipped unless opted into explicitly, so a plain `npm test` never hits
// the network. Run it with:
//
//   npm run test:backup-roundtrip
//
// which sets RUN_BACKUP_ROUNDTRIP=1. Only then is .env loaded for the server details.
const shouldRun = process.env.RUN_BACKUP_ROUNDTRIP === '1'
if (shouldRun) {
  try {
    ;(process as unknown as { loadEnvFile: (p: string) => void }).loadEnvFile('.env')
  } catch {
    // No .env - the API-key guard below fails the suite loudly.
  }
}

const SCHEMA_SQL = readFileSync(
  path.join(process.cwd(), 'prisma/migrations/20260626000000_init/migration.sql'),
  'utf8',
)

// Two keys, because that is the whole point: ENCRYPTION_KEY is minted per install,
// so the site restoring a backup is virtually never the site that made it. Anything
// encrypted under SOURCE_KEY is noise to a site holding OTHER_KEY - and a site that
// keeps such noise around goes on insisting GitHub is connected while every call to
// it fails.
const SOURCE_KEY = 'a'.repeat(64)
const OTHER_KEY = 'b'.repeat(64)

// Extended exactly as the app's client is, so the round-trip exercises the same
// client the site runs on rather than a plainer one that happens to type-check.
async function connect(uri: string): Promise<ExtendedPrismaClient> {
  const db = new PrismaClient({ datasourceUrl: uri }).$extends(stalePlanRetryExtension)
  // A freshly-created endpoint takes a moment to accept connections.
  for (let attempt = 0; ; attempt++) {
    try {
      await db.$queryRawUnsafe('SELECT 1')
      return db
    } catch (err) {
      if (attempt >= 15) throw err
      await new Promise((r) => setTimeout(r, 2000))
    }
  }
}

// Apply the core init migration. Split into single statements because Prisma's
// raw executor sends one statement per call. The backup format shares this
// splitter, and the schema uses the same constrained SQL (no dollar-quoting), so
// this is a faithful exercise of it.
async function applySchema(db: ExtendedPrismaClient): Promise<void> {
  for (const statement of splitSqlStatements(SCHEMA_SQL)) {
    await db.$executeRawUnsafe(statement)
  }
}

// ---------------------------------------------------------------------------
// Module schemas
// ---------------------------------------------------------------------------
//
// This test used to build core's schema and nothing else, which meant the one
// gate that proves a backup restores never had a single module table or module
// SEQUENCE in front of it. Modules are where most of a site's rows live, and a
// standalone sequence is the exact thing TRUNCATE ... RESTART IDENTITY does not
// put back - miss it and a restored shop hands out order number 1 again.
//
// So: build the module schemas too, discovered from the modules folder rather
// than named here. Naming one would be a module leak into core, and a list would
// go stale the day somebody adds a module.
//
// Migrations are read with splitMigrationStatements, NOT with the backup format's
// own splitSqlStatements. The two inputs have different authors and different
// syntax: our migrations carry `$$`-quoted DO blocks (shop alone has six) and the
// restore splitter, correctly, knows nothing about dollar-quoting because the
// format it parses never uses it. Feeding migrations to it chopped those blocks in
// half, so every module using one had to be skipped - which is how this gate came
// to silently exclude shop and shop-variations, the two modules holding most of a
// site's tables, while reporting a clean pass. See lib/backup/migration-sql.ts for
// why that is a second splitter rather than a widened one.
//
// A module that declares `requiresModules` used to be kept out on the grounds that
// its migrations expect tables from a module which may not be checked out on this
// machine at all. On a full checkout that reasoning is nearly always false - shop
// is built by this very gate - so the whole shop family sat out a run in which its
// one dependency had been applied moments earlier. On 2026-09-08
// address-lookup-for-shop gained three columns, the gate printed
// `address-lookup-for-shop (requires shop)` and reported four tests passed.
//
// So a declared dependency keeps a module out only when the dependency is really
// not there: not checked out, not covered itself, or tangled in a cycle. What
// survives is sorted dependency-first, so shop's tables exist before anything
// built on top of them goes near the database.
//
// Whatever is left is applied one migration FILE per transaction, exactly as
// scripts/run-module-migrations.mjs does it on a real deploy, so a module that
// will not build simply is not covered rather than taking the run with it - and a
// module whose dependency threw is skipped in turn rather than being handed a
// half-built schema to fail against.
//
// Per file, not per module, and that is not a detail. A module that declares
// DEFERRABLE constraints or constraint triggers queues trigger events that only
// fire at COMMIT; a later file that ALTERs one of those tables inside the SAME
// transaction is refused with 55006 "cannot ALTER TABLE ... because it has
// pending trigger events". The deploy runner never sees it, because it commits
// between files. One transaction per module did, and that is how uk-bookkeeping
// sat out this gate in every run while installing perfectly well everywhere
// else. The gate must build a schema the way installs build it, or it is
// testing something no site will ever have.
//
// EVERY exclusion is printed, whether it was decided here while reading or later
// while applying. That is not tidiness: a gate that narrows itself in silence
// reports a pass it has not earned, and this one did exactly that for as long as
// the dollar-quote rule existed. If you change what gets skipped, make sure it
// still says so out loud.

/** `files` holds one entry per migration file, in order, each split into its
 *  statements: a file is the unit the deploy runner commits, so it is the unit
 *  this gate commits too. */
type ModuleSchema = { name: string; requires: string[]; files: string[][] }
type ModuleExclusion = { name: string; why: string }
type ModuleCandidate = { name: string; requires: string[]; migrationsDir: string; files: string[] }

// `requiresModules` entries are objects ({ name, minVersion }), not strings.
// Joining them raw prints "requires [object Object]", which names the rule and
// hides the thing it is about - the exact failure mode this reporting exists to
// stop. Older manifests wrote plain strings, so both are read.
function readRequiredModules(manifestPath: string): string[] {
  const manifest = JSON.parse(readFileSync(manifestPath, 'utf8')) as {
    requiresModules?: Array<string | { name?: string }>
  }
  return (manifest.requiresModules ?? [])
    .map((r) => (typeof r === 'string' ? r : r?.name))
    .filter((r): r is string => !!r)
}

// Dependency-first order, plus the cycle that stopped it where there is one.
//
// Depth-first rather than Kahn's because a cycle has to be NAMED, not merely
// counted: "in a dependency cycle" with no members in it is the sort of reason
// that sends somebody off reading manifests by hand, which is barely better than
// not being told at all.
function topologicalOrder(candidates: Map<string, ModuleCandidate>): {
  order: string[]
  cycles: Map<string, string>
} {
  const order: string[] = []
  const cycles = new Map<string, string>()
  const state = new Map<string, 'visiting' | 'done'>()
  const stack: string[] = []

  const visit = (name: string): void => {
    const seen = state.get(name)
    if (seen === 'done') return
    if (seen === 'visiting') {
      const cycle = [...stack.slice(stack.indexOf(name)), name]
      const printed = cycle.join(' -> ')
      for (const member of cycle) cycles.set(member, printed)
      return
    }
    state.set(name, 'visiting')
    stack.push(name)
    // A dependency that is not a candidate is not a node: it is reported as a
    // missing dependency below, and recursing into nothing would only lose the
    // module that named it.
    for (const dep of candidates.get(name)?.requires ?? []) {
      if (candidates.has(dep)) visit(dep)
    }
    stack.pop()
    state.set(name, 'done')
    order.push(name)
  }

  for (const name of [...candidates.keys()].sort()) visit(name)
  return { order, cycles }
}

function readModuleSchemas(): { schemas: ModuleSchema[]; excluded: ModuleExclusion[] } {
  const root = path.join(process.cwd(), 'modules')
  if (!existsSync(root)) return { schemas: [], excluded: [] }

  const candidates = new Map<string, ModuleCandidate>()
  for (const name of readdirSync(root).sort()) {
    const manifestPath = path.join(root, name, 'cactus.module.json')
    const migrationsDir = path.join(root, name, 'migrations')
    // Not a module checkout at all (an empty folder left by a removed module, say).
    // Nothing to report: there is no schema here that anyone expected to be covered.
    if (!existsSync(manifestPath) || !existsSync(migrationsDir)) continue
    candidates.set(name, {
      name,
      requires: readRequiredModules(manifestPath),
      migrationsDir,
      files: readdirSync(migrationsDir).filter((f) => f.endsWith('.sql')).sort(),
    })
  }

  // Every reason a module is not built, keyed by module. Filled in three passes -
  // nothing to build, then cycles, then dependencies - and read back as the
  // printed exclusion list at the end.
  const dropped = new Map<string, string>()
  for (const candidate of candidates.values()) {
    if (candidate.files.length === 0) dropped.set(candidate.name, 'no migration files')
  }

  const { order, cycles } = topologicalOrder(candidates)
  for (const [name, printed] of cycles) {
    if (!dropped.has(name)) dropped.set(name, `in a dependency cycle: ${printed}`)
  }

  // Dependency-first, so by the time a module is judged its dependencies have
  // already been judged. That is what makes a single pass enough to carry an
  // exclusion the whole way down a chain: the module three steps above a missing
  // dependency is dropped by the same rule as the one directly above it.
  const schemas: ModuleSchema[] = []
  for (const name of order) {
    const candidate = candidates.get(name)
    if (!candidate || dropped.has(name)) continue

    const absent = candidate.requires.find((dep) => !candidates.has(dep))
    if (absent !== undefined) {
      dropped.set(name, `requires ${absent}, which is not checked out here`)
      continue
    }
    const uncovered = candidate.requires.find((dep) => dropped.has(dep))
    if (uncovered !== undefined) {
      dropped.set(name, `requires ${uncovered}, which is itself not covered`)
      continue
    }

    const sql = candidate.files.map((f) => readFileSync(path.join(candidate.migrationsDir, f), 'utf8'))
    schemas.push({
      name,
      requires: candidate.requires,
      files: sql.map((s) => splitMigrationStatements(s)),
    })
  }

  const excluded = [...dropped]
    .map(([name, why]) => ({ name, why }))
    .sort((a, b) => a.name.localeCompare(b.name))
  return { schemas, excluded }
}

const { schemas: MODULE_SCHEMAS, excluded: MODULE_EXCLUSIONS } = readModuleSchemas()

async function applyModuleSchemas(db: ExtendedPrismaClient): Promise<string[]> {
  const applied: string[] = []
  const appliedNames = new Set<string>()
  const refused: string[] = []

  // MODULE_SCHEMAS arrives dependency-first, so a module's tables are already
  // there by the time anything that builds on them runs.
  for (const mod of MODULE_SCHEMAS) {
    // A dependency that threw leaves this module nothing to attach to. Saying so
    // is worth more than letting it run: it would fail on a missing table and
    // report the same fault a second time, wearing the wrong module's name.
    const missing = mod.requires.filter((dep) => !appliedNames.has(dep))
    if (missing.length > 0) {
      refused.push(`${mod.name} (requires ${missing.join(', ')}, which did not apply)`)
      continue
    }

    try {
      // One transaction per file, as a deploy does it (see the note above). A
      // file that throws stops the module there: what came before it stays, as
      // it would on a real install, and the module is reported as not covered.
      for (const statements of mod.files) {
        await db.$transaction(
          async (tx) => {
            for (const statement of statements) await tx.$executeRawUnsafe(statement)
          },
          // Generous on purpose. Every statement is a round trip through the
          // SSH tunnel to the test server, so a long migration file (the inbox,
          // purchase orders) can pass a minute on a slow link. Past the limit
          // Prisma closes the transaction under the loop ("Transaction not
          // found"), its engine drops the connection, and every module after
          // fails with "Engine is not yet connected" until beforeAll times out
          // ten minutes later - a different module each run, which looked like
          // a flaky gate rather than a timeout.
          { maxWait: 30_000, timeout: 240_000 },
        )
      }
      applied.push(mod.name)
      appliedNames.add(mod.name)
    } catch (error) {
      // What Postgres actually said, not what Prisma wrapped it in.
      //
      // Two rounds of this were wrong before it was right, and both printed
      // something technically true and practically useless. `message.split('\n')[0]`
      // gave "uk-bookkeeping ()", because a Prisma error's first line is blank.
      // The first NON-empty line then gave "Invalid `prisma.$executeRawUnsafe()`
      // invocation:", which names the caller and not the fault. The cause sits
      // further down, on the "Raw query failed ... Message: ..." line.
      //
      // So: the most specific line available, falling back outwards rather than
      // to nothing. A module named as uncovered with no usable reason is only
      // marginally better than not naming it at all.
      const lines = ((error as Error).message ?? '').split('\n').map((l) => l.trim()).filter((l) => l !== '')
      const detail = lines.find((l) => /Message:|Raw query failed|ERROR:/i.test(l))
      refused.push(`${mod.name} (${detail ?? lines[0] ?? 'unknown error'})`)
    }
  }

  // Read-time exclusions first, then the ones that failed to apply. Both are
  // "this module's tables were NOT in front of the gate", and printing only the
  // second is what let the first kind go unnoticed for so long.
  const left = [...MODULE_EXCLUSIONS.map((e) => `${e.name} (${e.why})`), ...refused]
  console.log(`[roundtrip] module schemas built: ${applied.join(', ') || 'none'}`)
  if (left.length > 0) console.log(`[roundtrip] module schemas left out: ${left.join('; ')}`)
  return applied
}

// Every sequence, moved off its starting value.
//
// A sequence sitting at its start restores correctly by doing nothing at all,
// which is exactly the false pass this is here to prevent. Distinct values so a
// setval landing on the wrong sequence cannot look like a match either.
async function bumpSequences(db: ExtendedPrismaClient): Promise<string[]> {
  const names = await listSequences(db)
  for (let i = 0; i < names.length; i++) {
    await db.$executeRawUnsafe(`SELECT setval('${names[i]}', ${1000 + i * 7}, true)`)
  }
  return names
}

async function listSequences(db: ExtendedPrismaClient): Promise<string[]> {
  const rows = await db.$queryRawUnsafe<{ sequencename: string }[]>(
    `SELECT sequencename FROM pg_sequences WHERE schemaname = 'public' ORDER BY sequencename`,
  )
  return rows.map((r) => r.sequencename)
}

async function sequenceValues(db: ExtendedPrismaClient, names: string[]): Promise<Map<string, string>> {
  const out = new Map<string, string>()
  for (const name of names) {
    const rows = await db.$queryRawUnsafe<{ last_value: bigint | null; is_called: boolean }[]>(
      `SELECT last_value, is_called FROM ${quoteIdent(name)}`,
    )
    out.set(name, `${rows[0]?.last_value ?? 'null'}/${rows[0]?.is_called ?? 'null'}`)
  }
  return out
}

async function listTables(db: ExtendedPrismaClient): Promise<string[]> {
  const rows = await db.$queryRawUnsafe<{ table_name: string }[]>(`
    SELECT table_name FROM information_schema.tables
    WHERE table_schema = 'public' AND table_type = 'BASE TABLE' AND table_name != '_prisma_migrations'
    ORDER BY table_name
  `)
  return rows.map((r) => r.table_name)
}

// A content fingerprint per table, order-independent. Two databases with the same
// rows produce the same hashes whatever order the rows are stored in. This is the
// assertion that would have caught the history bug without anyone predicting it:
// a jsonb column that came back as text[] simply wouldn't have restored at all.
async function tableHashes(db: ExtendedPrismaClient, tables: string[]): Promise<Map<string, string>> {
  const out = new Map<string, string>()
  for (const table of tables) {
    const rows = await db.$queryRawUnsafe<{ h: string }[]>(
      `SELECT coalesce(md5(string_agg(t::text, '|' ORDER BY t::text)), 'empty') AS h
       FROM ${quoteIdent(table)} t`,
    )
    out.set(table, rows[0]!.h)
  }
  return out
}

// Seed the exact shapes that break naive serialisation. The jsonb-array on
// InfoPage.history / Layout.history is the literal regression; the String[] on
// Passkey.transports is the real SQL-array case that must NOT be confused with it.
async function seedAwkwardValues(db: ExtendedPrismaClient): Promise<void> {
  const history = JSON.stringify([
    { title: 'Home v1', at: '2026-01-01T00:00:00.000Z', byId: null },
    { title: "Home 'v2'", at: '2026-02-01T00:00:00.000Z', byId: 'u1' },
  ])

  // A valid minimal graph: Role <- User <- Passkey, plus the two history-bearing
  // content tables and SiteConfig. Raw inserts bypass Prisma's @updatedAt, so
  // every updatedAt is supplied by hand.
  await db.$executeRawUnsafe(`INSERT INTO "Role" ("id", "name") VALUES ('role-1', 'Owner')`)
  // The admin carries both kinds of encrypted-at-rest secret: an authenticator
  // enrolment and a phone for sign-in codes.
  await db.$executeRawUnsafe(
    `INSERT INTO "User" ("id", "email", "username", "roleId", "totpSecretEncrypted", "totpVerifiedAt",
                         "smsOtpPhoneEncrypted", "createdAt", "updatedAt")
     VALUES ('user-1', 'owner@example.com', 'owner', 'role-1', $1, now(), $2, now(), now())`,
    encryptSecret('JBSWY3DPEHPK3PXP'),
    encryptSecret('+447700900000'),
  )
  // The row that started all this: a GitHub App connection whose private key is
  // useless anywhere but the site that encrypted it.
  await db.$executeRawUnsafe(
    `INSERT INTO "GithubAppConnection" ("id", "appId", "appSlug", "installationId", "installationAccount",
                                        "privateKeyEncrypted", "webhookSecretEncrypted", "createdAt", "updatedAt")
     VALUES ('gh-1', '12345', 'cactus-test', '999', 'acme', $1, $2, now(), now())`,
    encryptSecret('-----BEGIN RSA PRIVATE KEY-----not a real key-----END RSA PRIVATE KEY-----'),
    encryptSecret('webhook-secret'),
  )
  // A member enrolled in authenticator-app 2FA. Member sign-in REFUSES an account
  // with no two-factor config at all, so an unreadable one must be demoted, never
  // deleted - see lib/backup/secrets.ts.
  await db.$executeRawUnsafe(
    `INSERT INTO "Member" ("id", "email", "username", "createdAt", "updatedAt")
     VALUES ('member-1', 'member@example.com', 'member', now(), now())`,
  )
  await db.$executeRawUnsafe(
    `INSERT INTO "MemberTwoFactor" ("id", "memberId", "method", "secretEncrypted", "verified", "createdAt")
     VALUES ('m2fa-1', 'member-1', 'AUTHENTICATOR_APP', $1, true, now())`,
    encryptSecret('KRSXG5CTMVRXEZLU'),
  )
  await db.$executeRawUnsafe(
    `INSERT INTO "SiteConfig" ("id", "adminPath", "setupCompleted", "designTokens", "updatedAt")
     VALUES ('singleton', 'cactus-admin', true, '{"probe":"json object"}'::jsonb, now())`,
  )
  await db.$executeRawUnsafe(
    `INSERT INTO "InfoPage" ("id", "slug", "title", "body", "bodyFormat", "history", "status", "createdAt", "updatedAt")
     VALUES ('page-1', 'home', 'Home', '', 'builder', $1::jsonb, 'published', now(), now())`,
    history,
  )
  await db.$executeRawUnsafe(
    `INSERT INTO "Layout" ("id", "name", "history", "priority", "updatedAt")
     VALUES ('layout-1', 'Default', $1::jsonb, 0, now())`,
    history,
  )
  // A real text[] column, and an empty one, right next to the jsonb arrays above.
  await db.$executeRawUnsafe(
    `INSERT INTO "Passkey" ("id", "userId", "credentialId", "publicKey", "counter", "transports", "createdAt")
     VALUES ('pk-1', 'user-1', 'cred-1', '\\x00'::bytea, 0, ARRAY['usb','nfc']::text[], now())`,
  )
  await db.$executeRawUnsafe(
    `INSERT INTO "Passkey" ("id", "userId", "credentialId", "publicKey", "counter", "transports", "createdAt")
     VALUES ('pk-2', 'user-1', 'cred-2', '\\x01'::bytea, 5, ARRAY[]::text[], now())`,
  )
}

describe.skipIf(!shouldRun)('backup round-trip against a real database', () => {
  let vps: VpsConfig
  let role: TestRole
  let srcDatabase: TestDatabase
  let dstDatabase: TestDatabase
  let srcDb: ExtendedPrismaClient
  let dstDb: ExtendedPrismaClient
  let tables: string[]
  let sequences: string[]
  let modulesCovered: string[]
  let backupSql: string

  beforeAll(async () => {
    vps = vpsConfigFromEnv()
    // Anything a previous crashed run left behind, before adding more.
    await dropStaleTestObjects(vps)

    // Seed as the SOURCE site: every secret below is encrypted with its key.
    process.env.ENCRYPTION_KEY = SOURCE_KEY

    const stamp = Date.now()
    role = await createTestRole(vps, `cactus_rt_role_${stamp}`)

    // Source = a fresh database built from the core schema and seeded.
    srcDatabase = await createTestDatabase(vps, `cactus_rt_src_${stamp}`, role)
    srcDb = await connect(srcDatabase.connectionUri)
    await applySchema(srcDb)
    modulesCovered = await applyModuleSchemas(srcDb)
    await seedAwkwardValues(srcDb)
    tables = await listTables(srcDb)
    sequences = await bumpSequences(srcDb)

    // Target = a clone of the seeded source, so the two start identical and the
    // restore has something faithful to be checked against. Postgres will not copy
    // a template anybody is connected to, hence the disconnect; Prisma reconnects
    // by itself on the next query.
    await srcDb.$disconnect()
    dstDatabase = await createTestDatabase(vps, `cactus_rt_dst_${stamp}`, role, srcDatabase.name)
    dstDb = await connect(dstDatabase.connectionUri)
    // Twenty minutes: the per-file allowance above, across forty-odd modules on
    // a slow tunnel, can pass ten. A healthy run still takes about a minute.
  }, 1_200_000)

  // Cleanup runs whatever happened above: a half-provisioned run must still leave
  // the server as it found it. Each step is independently guarded so one failure
  // cannot strand the rest, and the final sweep is the backstop.
  afterAll(async () => {
    await srcDb?.$disconnect().catch(() => {})
    await dstDb?.$disconnect().catch(() => {})
    if (!vps) return
    if (dstDatabase) await dropTestDatabase(vps, dstDatabase.name).catch(() => {})
    if (srcDatabase) await dropTestDatabase(vps, srcDatabase.name).catch(() => {})
    if (role) await dropTestRole(vps, role.name).catch(() => {})
    await dropStaleTestObjects(vps).catch(() => {})
  }, 600_000)

  it('dumps, restores, and lands on a byte-identical database', async () => {
    // The dump's own 58s ceiling is for the server, where it sits beside its
    // database. Here it runs on a developer's machine, one round trip through
    // the SSH tunnel per query, and at ~40ms a trip a full module set lands
    // right on that line - Prisma closes the snapshot mid-read and the gate
    // goes red for distance rather than for anything about the SQL. What is
    // under test is that the dump is right, not that it is quick, so the
    // snapshot gets the time the distance costs - the same allowance the
    // schema build above has for the same reason.
    const distantSrc = new Proxy(srcDb, {
      get(target, prop, receiver) {
        if (prop === '$transaction') {
          return (fn: Parameters<typeof target.$transaction>[0], options?: { timeout?: number }) =>
            (target.$transaction as (f: unknown, o: unknown) => Promise<unknown>)(fn, { ...options, timeout: 300_000 })
        }
        const value: unknown = Reflect.get(target, prop, receiver)
        return typeof value === 'function' ? (value as (...args: unknown[]) => unknown).bind(target) : value
      },
    })
    backupSql = await buildBackupSql(distantSrc, SCHEMA_SQL, new Date().toISOString())
    expect(backupSql).toContain('INSERT INTO "InfoPage"')
    // The heart of it: a jsonb array must be written as a JSON literal - `'[{...}]'` -
    // and never as a SQL array of JSON strings, which is what the bug produced:
    // ARRAY['{"title":...}', '{"title":...}'] typed text[], which jsonb rejects.
    // (Postgres normalises jsonb key order, hence matching on the value not the key.)
    expect(backupSql).toMatch(/'\[\{"at":/)
    expect(backupSql).toContain('Home v1')
    expect(backupSql).not.toMatch(/ARRAY\['\{/)
    // ...while a genuine text[] column still gets a cast SQL array literal.
    expect(backupSql).toMatch(/ARRAY\['usb', 'nfc'\]::text\[\]/)

    const expectedTables = await tableHashes(srcDb, tables)
    const expectedSequences = await sequenceValues(srcDb, sequences)

    // Knock the target out of shape so a restore that quietly does nothing can't
    // pass: empty the seeded tables and rewind every counter.
    for (const table of ['InfoPage', 'Layout', 'Passkey', 'User', 'SiteConfig']) {
      await dstDb.$executeRawUnsafe(`TRUNCATE TABLE ${quoteIdent(table)} CASCADE`)
    }
    for (const sequence of sequences) {
      await dstDb.$executeRawUnsafe(`SELECT setval('${sequence}', 1, false)`)
    }

    const result = await restoreDatabaseFromSql(backupSql, dstDb)
    expect(result.rowsInserted).toBeGreaterThan(0)
    expect(result.tablesRestored).toContain('InfoPage')
    expect(result.skippedTables).toEqual([])
    // Restoring under the key that wrote them, so every secret is readable and
    // nothing may be thrown away. The byte-identical check below covers this too,
    // but an over-eager sweep deserves to fail by name.
    expect(result.secretsChecked).toBe(true)
    expect(result.clearedSecrets).toEqual([])

    const actualTables = await tableHashes(dstDb, tables)
    const mismatched = tables.filter((t) => actualTables.get(t) !== expectedTables.get(t))
    expect(mismatched, 'these tables did not survive the round-trip').toEqual([])

    // The counters. A module's standalone sequence is not table-owned, so the
    // TRUNCATE ... RESTART IDENTITY inside the restore does not touch it: only
    // the setval section puts it back, and a dump that forgets one hands out an
    // order number that has already been used.
    const actualSequences = await sequenceValues(dstDb, sequences)
    const rewound = sequences.filter((s) => actualSequences.get(s) !== expectedSequences.get(s))
    expect(rewound, 'these counters did not survive the round-trip').toEqual([])
    expect([...result.sequencesRestored].sort()).toEqual([...sequences].sort())
  }, 600_000)

  // The gate is only worth what it covers. Core alone was what it covered until
  // Stage 10 of the purchase orders work, and every module table and module
  // counter went through it untested for a year.
  it('had module tables and module counters in front of it, not just core', () => {
    expect(modulesCovered.length).toBeGreaterThan(0)
    const moduleTables = tables.filter((t) => /^[a-z]+_/.test(t))
    expect(moduleTables.length).toBeGreaterThan(0)
    const moduleSequences = sequences.filter((s) => /^[a-z]+_/.test(s))
    expect(moduleSequences.length).toBeGreaterThan(0)
  })

  // The bug this was written for: restore dwoffice.furniture onto a fresh install and
  // the site announced GitHub was connected, then failed every call to it with
  // OpenSSL's "Unsupported state or unable to authenticate data" - because a fresh
  // install mints its own ENCRYPTION_KEY, and the restored credentials were encrypted
  // with the old one.
  it('clears the secrets it cannot decrypt, so a restored site never claims a connection it has not got', async () => {
    // A different install, therefore a different key. This is the NORMAL case for a
    // restore, not an exotic one.
    process.env.ENCRYPTION_KEY = OTHER_KEY
    try {
      const result = await restoreDatabaseFromSql(backupSql, dstDb)
      expect(result.secretsChecked).toBe(true)
      expect(result.clearedSecrets.join(' | ')).toMatch(/GitHub App connection/)

      // The row that did the lying.
      const gh = await dstDb.$queryRawUnsafe<{ n: bigint }[]>(
        `SELECT count(*) AS n FROM "GithubAppConnection"`,
      )
      expect(Number(gh[0]!.n)).toBe(0)

      // An enrolment left behind offers the owner an authenticator step at login that
      // no code on earth can satisfy, so the flags go with the secret.
      const [user] = await dstDb.$queryRawUnsafe<
        { totpSecretEncrypted: string | null; totpVerifiedAt: Date | null; smsOtpPhoneEncrypted: string | null }[]
      >(`SELECT "totpSecretEncrypted", "totpVerifiedAt", "smsOtpPhoneEncrypted" FROM "User" WHERE "id" = 'user-1'`)
      expect(user!.totpSecretEncrypted).toBeNull()
      expect(user!.totpVerifiedAt).toBeNull()
      expect(user!.smsOtpPhoneEncrypted).toBeNull()

      // The member keeps a second factor: demoted to an emailed code, never deleted -
      // member sign-in refuses an account with no two-factor config at all, so deleting
      // the row would lock them out just as thoroughly as leaving the dead secret in it.
      const m2fa = await dstDb.$queryRawUnsafe<
        { method: string; secretEncrypted: string | null; verified: boolean }[]
      >(`SELECT "method"::text AS method, "secretEncrypted", "verified" FROM "MemberTwoFactor" WHERE "memberId" = 'member-1'`)
      expect(m2fa).toHaveLength(1)
      expect(m2fa[0]!.method).toBe('EMAIL')
      expect(m2fa[0]!.secretEncrypted).toBeNull()
      expect(m2fa[0]!.verified).toBe(false)

      // None of which is licence to touch the actual content.
      const pages = await dstDb.$queryRawUnsafe<{ n: bigint }[]>(`SELECT count(*) AS n FROM "InfoPage"`)
      expect(Number(pages[0]!.n)).toBe(1)
    } finally {
      process.env.ENCRYPTION_KEY = SOURCE_KEY
    }
  }, 600_000)

  it('refuses a backup from a newer Cactus, and changes nothing when it does', async () => {
    // Simulate the target running an OLDER Cactus: it lacks a column the backup
    // carries. The restore must say so in English and leave the data alone.
    await dstDb.$executeRawUnsafe(`ALTER TABLE "InfoPage" DROP COLUMN "metaDescription"`)

    // Hashed AFTER the drop, so the comparison isolates what the restore did
    // rather than what the schema change did.
    const before = await tableHashes(dstDb, ['InfoPage'])

    await expect(restoreDatabaseFromSql(backupSql, dstDb)).rejects.toThrow(/NEWER version of Cactus/)

    // "Nothing has been changed" has to be true, not just a nice thing to say:
    // the check must run before the TRUNCATE, not halfway through it.
    const after = await tableHashes(dstDb, ['InfoPage'])
    expect(after.get('InfoPage')).toBe(before.get('InfoPage'))
    expect(before.get('InfoPage')).not.toBe('empty')
  }, 600_000)
})
