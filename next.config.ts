import type { NextConfig } from 'next'
import path from 'path'
import pkg from './package.json'
import { ICON_PATHS, ICON_ROUTE_BASE } from './lib/config/favicon-variants'

// Prefer an explicit CLOUDFLARE_WORKER_HOSTNAME, else derive it from
// CLOUDFLARE_WORKER_URL — the admin auto-deploy sets the URL but not the bare
// hostname. Mirrors workerImageHost() in proxy.ts (kept in sync by hand; a
// config file can't cleanly share a runtime helper).
function workerImageHost(): string | undefined {
  const explicit = process.env.CLOUDFLARE_WORKER_HOSTNAME?.trim()
  if (explicit) return explicit
  const url = process.env.CLOUDFLARE_WORKER_URL?.trim()
  if (!url) return undefined
  try {
    return new URL(/^https?:\/\//i.test(url) ? url : `https://${url}`).hostname
  } catch {
    return undefined
  }
}

// Direct serving mode (lib/media/serving-mode.ts), read at build time because the
// image config below is fixed at build. Both default to the Worker set-up every
// install had before the option existed, and produce exactly that config.
function mediaServingMode(): string {
  return (process.env.MEDIA_SERVING_MODE ?? '').trim().toLowerCase() === 'direct' ? 'direct' : ''
}

function mediaDirectResize(): string {
  return (process.env.MEDIA_DIRECT_RESIZE ?? '').trim().toLowerCase() === 'platform' ? 'platform' : ''
}

// The site's own host, which serves /api/media/<key> in direct mode. The
// platform's optimiser fetches pictures from there (and follows the redirect to
// the bucket), so it has to be on the remote allowlist.
function siteImageHost(): string | undefined {
  const url = (process.env.SITE_URL || process.env.NEXT_PUBLIC_SITE_URL || '').trim()
  if (!url) return undefined
  try {
    return new URL(/^https?:\/\//i.test(url) ? url : `https://${url}`).hostname
  } catch {
    return undefined
  }
}

// The Turbopack build cache is the one part of the build that cannot be debugged
// from here: when it goes wrong the symptom is a build that produces no output at
// all and is killed by Vercel's 45-minute limit, which is also long enough to make
// bisecting it by pushing commits impractical. So it is a switch rather than a
// constant. Set CACTUS_TURBOPACK_BUILD_CACHE=0 in the site's environment variables
// and redeploy to take it out of the picture; that is an env-var-only change, so it
// ships through the redeploy API in seconds instead of needing a code change to
// reach a build that is already broken. scripts/next-build.mjs sets the same
// variable on itself when it has to retry a stalled build.
function turbopackBuildCache(): boolean {
  return process.env.CACTUS_TURBOPACK_BUILD_CACHE !== '0'
}

// How many worker processes `next build` starts for "Collecting page data" and
// "Generating static pages". Next sizes that pool from os.cpus().length - 1, which
// counts the machine's cores, not what the build is allowed to use. On a server
// (cactus-host) the build runs under a systemd CPU quota of four cores on a
// twelve-core box, so Next started eleven workers, each loading the whole server
// bundle, and the build went over its memory ceiling and was killed mid "Generating
// static pages" on 2026-12-03. cactus-host passes CACTUS_BUILD_CPUS from its CPU
// quota, and scripts/next-build.mjs lowers it on the retry after an out-of-memory
// kill. Unset (Vercel, a local build) leaves Next's own default exactly as before.
function buildCpus(): number | undefined {
  const raw = process.env.CACTUS_BUILD_CPUS?.trim()
  if (!raw || !/^\d+$/.test(raw)) return undefined
  const n = Number(raw)
  return n >= 1 ? n : undefined
}

// Which hosting platform is building this. Netlify marks its builds with
// NETLIFY=true but does not promise the same variable to its functions at runtime,
// so the build-time answer is baked in here and read back by
// lib/hosting/provider.ts. Vercel sets VERCEL=1 at runtime too, so it needs no help,
// but recording it keeps the value meaningful on both. A server (cactus-host) sets
// CACTUS_HOSTING_PROVIDER=server in the site's env file itself; it has to be passed
// through here, because the `env` block below inlines this answer into the bundle and
// would otherwise overwrite it with an empty string. Empty means a local build.
function hostingProvider(): string {
  if (process.env.VERCEL === '1') return 'vercel'
  if (process.env.NETLIFY === 'true') return 'netlify'
  if (process.env.CACTUS_HOSTING_PROVIDER === 'server') return 'server'
  return ''
}

// On Netlify, proxy.ts runs as an edge function, and Netlify's edge loader cannot
// load Prisma: its generated client resolves itself through the
// `#main-entry-point` package import, which that loader does not support. So a
// Netlify build swaps the proxy's data seam for the version that asks a Node
// route over HTTP instead (lib/proxy/data.ts explains the seam). Both bundlers
// are covered: Turbopack for builds, webpack for `next dev` and `--webpack`.
// Vercel and local builds get neither key, so their config is exactly as before.
const PROXY_DATA_SEAM = '@/lib/proxy/data'
const PROXY_DATA_NETLIFY = './lib/proxy/data.netlify.ts'

function netlifyProxyAliases(): Pick<NextConfig, 'turbopack' | 'webpack'> {
  return {
    turbopack: { resolveAlias: { [PROXY_DATA_SEAM]: PROXY_DATA_NETLIFY } },
    webpack: (webpackConfig: { resolve?: { alias?: Record<string, string> } }) => {
      webpackConfig.resolve ??= {}
      webpackConfig.resolve.alias = {
        ...webpackConfig.resolve.alias,
        [`${PROXY_DATA_SEAM}$`]: path.resolve(process.cwd(), PROXY_DATA_NETLIFY),
      }
      return webpackConfig
    },
  }
}

const config: NextConfig = {
  ...(hostingProvider() === 'netlify' ? netlifyProxyAliases() : {}),
  env: {
    NEXT_PUBLIC_APP_VERSION: pkg.version,
    NEXT_TELEMETRY_DISABLED: '1',
    CACTUS_HOSTING_PROVIDER: hostingProvider(),
    // Inlined so the browser-side image loader and the Media settings page see the
    // same serving mode the server does. Empty on every Worker-mode install.
    CACTUS_MEDIA_SERVING_MODE: mediaServingMode(),
    CACTUS_MEDIA_DIRECT_RESIZE: mediaDirectResize(),
  },
  images: {
    remotePatterns: [
      {
        // Cloudflare Worker URL for proxied object-storage providers
        // Set CLOUDFLARE_WORKER_HOSTNAME in environment variables
        protocol: 'https',
        hostname: workerImageHost() ?? 'placeholder.workers.dev',
      },
      // Direct providers serve straight from their own CDN domains.
      { protocol: 'https', hostname: 'res.cloudinary.com' },
      { protocol: 'https', hostname: 'ik.imagekit.io' },
      { protocol: 'https', hostname: '*.imagekit.io' },
      // Direct serving mode: pictures come from this site's own /api/media.
      ...(mediaServingMode() === 'direct' && siteImageHost()
        ? [{ protocol: 'https' as const, hostname: siteImageHost()!, pathname: '/api/media/**' }]
        : []),
    ],
    // The custom loader turns Next's own optimiser off entirely (it answers 404).
    // An owner serving straight from the bucket who has asked for the platform's
    // resizing gets Next's default loader instead, which is the only way to reach
    // it. Every other install keeps the custom loader exactly as before.
    ...(mediaServingMode() === 'direct' && mediaDirectResize() === 'platform'
      ? {}
      : { loader: 'custom' as const, loaderFile: './lib/media/loader.ts' }),
  },
  async rewrites() {
    return {
      // beforeFiles runs ahead of the static file handler, which is the whole
      // point: /favicon.ico has to reach the branding route rather than a file
      // in /public. Everything that has no document head - /sitemap.xml,
      // /robots.txt, a JSON response - falls back to this address for its tab
      // icon, so it must answer with the site's own favicon and not Cactus's.
      beforeFiles: [
        // Every icon address, each to its own path on the icon route. The
        // variant is a PATH segment, not a query: under `next start` a query
        // added by a rewrite never reached the route, and every sized PNG
        // answered with the 96px favicon. The list lives in one place
        // (ICON_PATHS) so the route, the layout and this cannot drift apart.
        ...Object.entries(ICON_PATHS).map(([source, variant]) => ({
          source,
          destination: `${ICON_ROUTE_BASE}/${variant}`,
        })),
      ],
      // afterFiles, so a real file in /public/.well-known still wins and this
      // only answers paths nothing else does. Domain-verification files (Apple
      // Pay's, say) are demanded at a fixed path by whoever is checking, which
      // is out of reach of a module's own /api/m/<module>/… routes - so core
      // owns the path and asks the modules what belongs at it. See
      // lib/well-known/providers.ts.
      afterFiles: [
        { source: '/.well-known/:path*', destination: '/api/well-known/:path*' },
        // The Markdown twin of any public page, at that page's own address with
        // .md on the end. afterFiles for the same reason as the line above: a
        // real file in /public wins, and so does any route the app already has.
        //
        // The pattern captures the whole path with its suffix intact rather
        // than stripping it here, so the route can tell /guide.md (a Markdown
        // twin) from a page whose slug is genuinely "guide.md". See
        // app/api/agent-content/markdown/[...path]/route.ts.
        { source: '/:mdPath(.*\\.md)', destination: '/api/agent-content/markdown/:mdPath' },
      ],
      fallback: [],
    }
  },
  async headers() {
    // In development, static chunks and source maps are same-origin. Adding an
    // Access-Control-Allow-Origin header makes WebKit/Safari treat them as CORS
    // resources and then reject them ("access control checks"), which breaks
    // source-map loading and Turbopack HMR. Only emit CORS for production, where
    // assets may be served from a separate CDN origin.
    if (process.env.NODE_ENV !== 'production') return []
    return [
      {
        source: '/_next/static/:path*',
        headers: [{ key: 'Access-Control-Allow-Origin', value: '*' }],
      },
    ]
  },
  experimental: {
    // typedRoutes: true, // enable once stable in Next.js 16
    // Barrel-file packages: import only the modules actually used rather than the
    // whole index. date-fns in particular is enormous on disk and only a handful of
    // its functions are ever called.
    optimizePackageImports: ['date-fns', 'date-fns-tz'],
    // Turbopack writes its compilation cache to .next/cache, which Vercel already
    // restores from the previous deployment. Without this, the 40s compile is paid
    // in full on every deploy even when the diff is a version bump; with it, only
    // what actually changed is recompiled. On by default from Next 16.3, stated
    // here anyway because the value is a switch - see turbopackBuildCache().
    turbopackFileSystemCacheForBuild: turbopackBuildCache(),
    // Only present when set, so an unset variable is Next's default and not 0 or
    // undefined written over it - see buildCpus().
    ...(buildCpus() ? { cpus: buildCpus() } : {}),
  },
  // draco3d ships an Emscripten glue file whose only way to find its sibling
  // `.wasm` is `readFileSync(__dirname + '/draco_decoder.wasm')`. Bundling that
  // glue into a serverless function rewrites `__dirname` to a placeholder base
  // (`/ROOT/node_modules/draco3d/...`), where no wasm sits, so the 3D-model
  // optimiser aborts with ENOENT on the deployed build while working fine in
  // dev. Keeping the package external preserves the real `__dirname`; the trace
  // include below then makes sure the wasm actually ships next to it. meshopt
  // needs neither - it base64-inlines its wasm.
  // puppeteer-core and @sparticuz/chromium-min must stay external for the same
  // class of reason: the chromium package unpacks a browser into /tmp at runtime
  // and then hands the path to puppeteer, so bundling either one breaks the paths
  // they resolve against themselves. Only a route that prints a document loads
  // them, and it does so through a dynamic import, so nothing else pays for them
  // being here. See lib/documents/chromium.ts for why it is the "-min" package
  // and where the browser itself now comes from.
  serverExternalPackages: ['draco3d', 'puppeteer-core', '@sparticuz/chromium-min'],
  typescript: {
    // `next build` runs a full tsc pass that duplicates the `tsc --noEmit` gate
    // every change already goes through (see CLAUDE.md work loop). On Vercel it
    // was 26s of a 123s build, sat squarely on the deploy critical path. The type
    // check is not dropped, only moved off the deploy: run `npm run typecheck`.
    ignoreBuildErrors: true,
  },
  // The database backup route reads this file at runtime via fs, not a static
  // import - the file tracer can't see it otherwise, so it'd be missing from
  // the deployed function bundle on Vercel despite working fine in dev.
  // Keys here are ROUTE-PATH GLOBS matched with `contains` semantics against the
  // normalized route (e.g. `/app/api/m/[module]/[...path]/route`), NOT file paths.
  // A file-path key like 'app/api/x/route.ts' never matches - and literal `[id]`
  // segments in a key are parsed as glob character classes, so dynamic routes must
  // be written with `*` instead. Both the webpack matcher (collect-build-traces.js)
  // and the Turbopack one (crates/next-api/src/nft_json.rs) agree on this; every
  // key below is written to match under both.
  outputFileTracingIncludes: {
    '/api/admin/backup/database': ['./prisma/migrations/**'],
    // Modules can ship browser assets (e.g. ML model + wasm) served same-origin
    // by a module route that reads them via fs. Generic glob (no module name)
    // so any module's assets/ dir is traced into the module-API function.
    // @sparticuz/chromium's brotli packs used to be forced in here: the full
    // package finds its browser by resolving `../bin` against its own file URL
    // and reading it with fs, invisible to the file tracer exactly like draco3d's
    // wasm above, and without the include executablePath() threw "The input
    // directory does not exist" - which is what made the first live shop's PDF
    // route 500. That cost ~66MB in this function and another 66MB in
    // node_modules, and node_modules is half of what Vercel keeps as the build
    // cache, which has a hard 1.5GB limit that this site was going over on every
    // other deploy. It is @sparticuz/chromium-min now, which has no bin directory
    // to trace: see lib/documents/chromium.ts.
    '/api/m/**': ['./modules/*/assets/**'],
    // draco3d's decoder wasm is read via fs at runtime (see serverExternalPackages
    // above), so the file tracer can't see it statically. Force it into every
    // function that can run the 3D-model optimiser: the two explicit optimise
    // routes and the upload record route, which auto-optimises new GLB uploads.
    '/api/admin/media/*/optimise': ['./node_modules/draco3d/draco_decoder.wasm'],
    '/api/admin/media/bulk-optimise': ['./node_modules/draco3d/draco_decoder.wasm'],
    '/api/admin/media/record': ['./node_modules/draco3d/draco_decoder.wasm'],
  },
  // The other half of the tracer's story: files it copies into every function and
  // that no function can ever load.
  //
  // @prisma/client ships the query engine AND the query compiler as base64-inlined
  // WebAssembly for all five dialects it supports - CockroachDB, MySQL, SQL Server,
  // SQLite and PostgreSQL - and the tracer, which cannot know which one is live,
  // takes all ten into every route. That is 53 MB per function. Measured on a real
  // build of this site: 261 traces, 462 MB of distinct files, 29.8 GB written across
  // the functions, and 14 GB of it - 47% - was this. Vercel hashes and uploads that
  // pile in "Deploying outputs", which is why the step costs 80-120s.
  //
  // None of it can run here. The wasm client is for Edge and for driver adapters:
  // this schema declares neither (no `driverAdapters` preview feature, no
  // `engineType`), no route sets `runtime = 'edge'`, and proxy.ts is Node-only by
  // design - see its own header. What actually serves every query is the native
  // engine, node_modules/.prisma/client/libquery_engine-<platform>.node, which is
  // traced separately and is deliberately NOT touched here.
  //
  // Keyed on '**' because these are route globs, matched with `contains` semantics
  // (see outputFileTracingIncludes above): '**' is every route. Exclude patterns are
  // resolved against the project root and matched the same way, so a leading './'
  // is the project directory - see collect-build-traces.js.
  //
  // If a future Cactus ever does want the wasm client - an Edge route, or a driver
  // adapter - this block is what has to come out first, or the build will trace a
  // client whose engine is missing and the route will fail at runtime, not at build.
  outputFileTracingExcludes: {
    '**': [
      './node_modules/@prisma/client/runtime/query_engine_bg.*.wasm-base64.*',
      './node_modules/@prisma/client/runtime/query_compiler_bg.*.wasm-base64.*',
      './node_modules/.prisma/client/query_engine_bg.wasm',
    ],
  },
  // Security headers are applied in proxy.ts
}

export default config
