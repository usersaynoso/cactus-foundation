// The two systemd units each site runs in: cactus-<site>-a and cactus-<site>-b.
//
// Two slots rather than one unit restarted in place is what makes a deploy free of
// downtime: the new release starts in the idle slot on its own port while the old one
// keeps serving, Caddy is pointed at it only once it has passed its health check, and
// only then is the old slot stopped. Each slot's directory is a symlink to a release,
// which systemd resolves when the unit starts, so pointing a slot at a different
// release is a symlink swap plus a restart.
//
// Units are written per site rather than as one template, because a template cannot
// carry a per-site User= or port. They show up in Cockpit's Services page under the
// same names.

import type { HostConfig } from './config.ts'
import { siteSlice } from './monitor-proc.ts'
import type { SitePaths, SiteRecord, SlotName } from './store.ts'

export function slotUnit(config: HostConfig, site: SiteRecord, paths: SitePaths, slot: SlotName): string {
  const dir = paths.slot(slot)
  const port = site.ports[slot]
  const tuning = config.site.perSite[site.id]
  return [
    '# Written by cactus-host. Rewritten whenever the site is updated, so edits here are lost.',
    '[Unit]',
    `Description=Cactus site ${site.id} (slot ${slot})`,
    'After=network-online.target postgresql.service pgbouncer.service',
    'Wants=network-online.target',
    '',
    '[Service]',
    'Type=simple',
    `User=${site.user}`,
    `Group=${site.user}`,
    // Its own slice, shared with its builds, so the monitor can read the whole site's
    // CPU, memory and disk use from one cgroup (monitor-proc.ts).
    `Slice=${siteSlice(site.id)}`,
    `WorkingDirectory=${dir}`,
    // The release's own copy of the env, taken when it was built - a later change to
    // the site's env file reaches the site with the next build, never by surprise on
    // a restart.
    `EnvironmentFile=${dir}/.cactus-env`,
    `Environment=NODE_ENV=production`,
    `Environment=PORT=${port}`,
    // `localhost`, never `127.0.0.1`: Next normalises 127.0.0.1 to localhost in
    // request.url but builds its own idea of the original URL from the -H value, so
    // every proxy.ts rewrite looked like a different site and was proxied to itself
    // over TLS (EPROTO). localhost still binds loopback only.
    `Environment=HOSTNAME=localhost`,
    `Environment=HOME=${paths.home}`,
    `Environment=NODE_OPTIONS=--max-old-space-size=${config.site.nodeMaxOldSpaceMb}`,
    ...(tuning?.mallocArenaMax ? [`Environment=MALLOC_ARENA_MAX=${tuning.mallocArenaMax}`] : []),
    `ExecStart=${config.nodeBin} ${dir}/node_modules/next/dist/bin/next start -H localhost -p ${port}`,
    'Restart=on-failure',
    'RestartSec=5',
    // SIGTERM lets Next stop taking connections and finish what it has; this is how
    // long it gets before systemd stops waiting.
    'KillSignal=SIGTERM',
    // Node exits 143 when SIGTERM stops it, which is a clean stop here, not a failure.
    'SuccessExitStatus=143',
    `TimeoutStopSec=${config.stopTimeoutSeconds}`,
    `MemoryMax=${config.site.memoryMax}`,
    ...(tuning?.memoryHigh ? [`MemoryHigh=${tuning.memoryHigh}`] : []),
    'NoNewPrivileges=yes',
    'PrivateTmp=yes',
    'ProtectSystem=strict',
    'ProtectHome=yes',
    `ReadWritePaths=${paths.root}`,
    'ProtectKernelTunables=yes',
    'ProtectControlGroups=yes',
    'RestrictSUIDSGID=yes',
    '',
    '[Install]',
    'WantedBy=multi-user.target',
    '',
  ].join('\n')
}

/**
 * Whole cores' worth of a systemd CPUQuota ("400%" is 4, "250%" is 2), never below
 * one. Null for anything that is not a plain percentage, so the build then falls back
 * to Next's own worker count rather than a number made up here.
 */
export function cpusFromQuota(quota: string): number | null {
  const match = /^(\d+(?:\.\d+)?)%$/.exec(quota.trim())
  if (!match) return null
  return Math.max(1, Math.floor(Number(match[1]) / 100))
}

/**
 * The systemd-run arguments for one build step, run as the site's user under the
 * build limits: low CPU and IO priority, a CPU quota and a memory ceiling, so a
 * build cannot starve the live sites or Postgres on the same box.
 */
export function buildStepArgs(
  config: HostConfig,
  site: SiteRecord,
  paths: SitePaths,
  releaseDir: string,
  command: string[]
): string[] {
  const cpus = cpusFromQuota(config.build.cpuQuota)
  return [
    '--wait',
    '--pipe',
    '--collect',
    '--quiet',
    `--unit=cactus-build-${site.id}-${Date.now().toString(36)}`,
    `--slice=${siteSlice(site.id)}`,
    `--uid=${site.user}`,
    `--gid=${site.user}`,
    `--working-directory=${releaseDir}`,
    '-p', `EnvironmentFile=${releaseDir}/.cactus-env`,
    '-p', `Nice=${config.build.nice}`,
    '-p', 'IOSchedulingClass=idle',
    '-p', `CPUQuota=${config.build.cpuQuota}`,
    '-p', `MemoryMax=${config.build.memoryMax}`,
    // systemd's default (stop) ends the whole unit the moment the kernel kills any
    // process in it for memory. That took the build wrapper down with the build, so
    // its out-of-memory retry (scripts/next-build.mjs) was announced and never ran.
    // With continue, only the process the kernel picked dies - the big `next build`,
    // never the small wrapper - and the wrapper gets to clean up and retry with fewer
    // workers. Every step still fails on a non-zero exit as before.
    '-p', 'OOMPolicy=continue',
    '-p', `RuntimeMaxSec=${config.build.timeoutMinutes * 60}`,
    '-p', 'NoNewPrivileges=yes',
    '-p', 'PrivateTmp=yes',
    `--setenv=HOME=${paths.home}`,
    // A fixed V8 heap ceiling, deliberately not derived from build.memoryMax. It only
    // bounds the JavaScript heap of the main `next build` (and npm) process: Next
    // strips the flag from its page workers, and Turbopack's memory is native, outside
    // the V8 heap altogether. Raising it with the memory cap would only let V8 collect
    // garbage later and hold more, which is the opposite of what a squeezed build
    // wants. If the JS heap ever does hit 4 GB, Node fails with a clear "heap out of
    // memory" in the log, which beats a silent kernel kill.
    '--setenv=NODE_OPTIONS=--max-old-space-size=4096',
    // Next's page-data and static-generation worker pool, sized to the CPU quota
    // rather than to every core on the machine. See buildCpus() in next.config.ts.
    ...(cpus ? [`--setenv=CACTUS_BUILD_CPUS=${cpus}`] : []),
    // npm would otherwise skip devDependencies the build needs if NODE_ENV were
    // ever set; it is not, but the flag on `npm ci` says so explicitly.
    '--setenv=CI=1',
    '--setenv=NEXT_TELEMETRY_DISABLED=1',
    '--',
    ...command,
  ]
}
