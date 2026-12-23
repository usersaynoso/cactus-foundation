// Each site's Caddy file, /etc/caddy/sites/<site>.caddy, imported by the main
// Caddyfile. Written whole every time anything about the site's routing changes - a
// switch-over, a new domain - and followed by a graceful Caddy reload, which keeps
// connections already open on the old config until they finish.
//
// Three things are answered by Caddy itself rather than the site:
//   - /.well-known/cactus-host-proof, a value only this site knows, so the setup
//     wizard can confirm a domain really reaches THIS site on THIS server;
//   - /_next/static/*, from a directory holding every kept release's files. A page
//     Cloudflare cached from the previous build still asks for that build's scripts,
//     and they are still there;
//   - /fit=scale-down/*, a mangled address no page links to (see junkImages below);
//   - while no release is live yet, a plain 503, rather than a proxy error.

import type { HostConfig } from './config.ts'
import type { SitePaths, SiteRecord } from './store.ts'

export const PROOF_PATH = '/.well-known/cactus-host-proof'

const HOSTNAME = /^(?=.{1,253}$)([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/

export function isValidHostname(name: string): boolean {
  return HOSTNAME.test(name)
}

function tlsLine(tls: { cert: string; key: string } | null): string[] {
  if (!tls) return []
  for (const path of [tls.cert, tls.key]) {
    if (!/^\/[A-Za-z0-9._/-]+$/.test(path)) throw new Error(`"${path}" is not a plain absolute path`)
  }
  return [`\ttls ${tls.cert} ${tls.key}`]
}

/**
 * The site's JSON access log, which cactus-monitor reads for requests, errors,
 * response times and bandwidth per site (monitor-traffic.ts). Caddy rolls it at
 * 50 MB and keeps 30 days: it holds visitor addresses, which are personal data.
 */
export const ACCESS_LOG_DIR = '/var/log/caddy'

function accessLog(siteId: string): string[] {
  return [
    '\tlog {',
    `\t\toutput file ${ACCESS_LOG_DIR}/${siteId}.access.log {`,
    '\t\t\troll_size 50MiB',
    '\t\t\troll_keep 20',
    '\t\t\troll_keep_for 720h',
    '\t\t}',
    '\t\tformat json',
    '\t}',
  ]
}

/**
 * Scrapers that split an image `srcset` on every comma cut Cloudflare's resize address
 * (`/cdn-cgi/image/width=640,quality=80,format=auto,fit=scale-down/<image>`) into pieces
 * and ask the site for the last one. Passed on, each renders the whole "not found" page;
 * at 10,000 an hour that was nearly half of one site's traffic. Answered here in a few
 * bytes instead, and cacheable so Cloudflare can answer repeats itself.
 */
function junkImages(): string[] {
  return ['\thandle /fit=scale-down/* {', '\t\theader Cache-Control "public, max-age=86400"', '\t\trespond 404', '\t}']
}

/**
 * The proxy for a domain nothing sits in front of. Caddy sees the visitor's own
 * connection, so it hands the site its source port in an RFC 7239 Forwarded header
 * (Gov-Client-Public-Port reads it). `header_up Forwarded` REPLACES whatever the
 * visitor sent, so it cannot be spoofed. IPv6 addresses are bracketed, as the RFC
 * requires, and are matched on their own because Caddy cannot bracket conditionally.
 * Never used behind Cloudflare: the port seen there is Cloudflare's, not the visitor's.
 */
function forwardedProxy(port: number): string[] {
  const proxy = (forValue: string) => [
    `\t\treverse_proxy localhost:${port} {`,
    `\t\t\theader_up Forwarded "for=\\"${forValue}:{http.request.remote.port}\\""`,
    '\t\t}',
  ]
  return [
    '\t@ipv6 remote_ip ::/0',
    '\thandle @ipv6 {',
    ...proxy('[{http.request.remote.host}]'),
    '\t}',
    '\thandle {',
    ...proxy('{http.request.remote.host}'),
    '\t}',
  ]
}

export function siteCaddyFile(config: HostConfig, site: SiteRecord, paths: SitePaths): string {
  for (const domain of site.domains) {
    if (!isValidHostname(domain)) throw new Error(`"${domain}" is not a valid domain name`)
  }
  const header = `# Written by cactus-host for site ${site.id}. Rewritten on every deploy, so edits here are lost.\n`
  if (site.domains.length === 0) return `${header}# No domains yet: add one with \`cactus-host domain add ${site.id} <name>\`.\n`

  const [primary, ...others] = site.domains as [string, ...string[]]
  const direct = new Set(site.directDomains ?? [])
  const livePort = site.liveSlot ? site.ports[site.liveSlot] : null
  const tlsFor = (domain: string) => site.domainTls?.[domain] ?? site.tls ?? config.tls
  const proof = [
    `\thandle ${PROOF_PATH} {`,
    '\t\theader Cache-Control "no-store"',
    `\t\trespond "${site.proof}" 200`,
    '\t}',
  ]
  // The whole site on one address: static files, the proof path and the live release.
  // A direct domain has nothing in front of Caddy, so it also passes on the visitor's
  // source port (see forwardedProxy), and it only ever gets a certificate of its own:
  // the site's or server's is a Cloudflare origin certificate, untrusted by browsers.
  const serve = (address: string, isDirect: boolean): string[] => [
    `${address} {`,
    ...tlsLine(isDirect ? (site.domainTls?.[address] ?? null) : tlsFor(address)),
    ...accessLog(site.id),
    `\troot * ${paths.static}`,
    ...proof,
    ...junkImages(),
    '\t@static {',
    '\t\tpath /_next/static/*',
    '\t\tfile',
    '\t}',
    '\thandle @static {',
    '\t\theader Cache-Control "public, max-age=31536000, immutable"',
    '\t\tfile_server',
    '\t}',
    ...(livePort
      ? isDirect
        ? forwardedProxy(livePort)
        : ['\thandle {', `\t\treverse_proxy localhost:${livePort}`, '\t}']
      : ['\thandle {', '\t\theader Cache-Control "no-store"', '\t\trespond "This site is still being built. Try again in a few minutes." 503', '\t}']),
    '}',
  ]
  // Every other domain sends visitors to the primary one, keeping path and query. The
  // proof path still answers, so a domain check can tell it reaches this site. Domains
  // sharing a certificate share a block; one in another zone gets a block of its own.
  // A direct domain is never a redirect: it is served in a block of its own.
  const groups = new Map<string, string[]>()
  for (const d of others.filter((d) => !direct.has(d))) {
    const key = JSON.stringify(tlsFor(d))
    groups.set(key, [...(groups.get(key) ?? []), d])
  }
  const redirects = [...groups.values()].flatMap((domains) => [
    '',
    `${domains.join(', ')} {`,
    ...tlsLine(tlsFor(domains[0] as string)),
    ...proof,
    '\thandle {',
    `\t\tredir https://${primary}{uri} permanent`,
    '\t}',
    '}',
  ])
  const directBlocks = others.filter((d) => direct.has(d)).flatMap((d) => ['', ...serve(d, true)])
  const lines = [header.trimEnd(), ...serve(primary, direct.has(primary)), ...directBlocks, ...redirects, '']
  return lines.join('\n')
}
