import http from 'node:http'
import { getSiteUrlOrNull } from '@/lib/config/env'
import { detectHostingProvider } from '@/lib/hosting/provider'

// Calling one scheduled job and saying honestly what came back.
//
// Shared by the dispatcher's own tick and by the Run now button on Settings >
// Schedules, because a job run by hand has to be the same job run the same way:
// a second calling path is a second set of behaviours, and the one nobody
// exercises is the one that is wrong when it matters.

// How much of a failing job's own answer to keep. `HTTP 500` on its own tells
// the owner only that something broke; the route's error message is the whole
// difference between a job somebody can fix and one nobody can.
const MAX_DETAIL_CHARS = 300

/** What a failing job actually said, as a suffix for the recorded status. Cron
 *  routes answer with `{ error }` or `{ message }` by convention; anything else
 *  is kept as trimmed text, because an HTML error page's first line still beats
 *  nothing.
 *
 *  This is only ever as good as the route's own error handling: an uncaught
 *  throw is masked by the framework into a bare "Internal Server Error" before
 *  it ever reaches us, which is why a cron route should catch its own failures
 *  and say what went wrong.
 *
 *  Never throws itself - a job that failed has already been recorded as failed,
 *  and losing that to a malformed body would be the worse bug. */
export async function describeFailure(res: Response): Promise<string> {
  try {
    const text = (await res.text()).trim()
    if (!text) return ''
    let message = text
    try {
      const parsed: unknown = JSON.parse(text)
      if (parsed && typeof parsed === 'object') {
        const record = parsed as Record<string, unknown>
        const field = record.error ?? record.message
        if (typeof field === 'string' && field.trim()) message = field.trim()
      }
    } catch {
      // Not JSON. The raw text is still the best answer available.
    }
    message = message.replace(/\s+/g, ' ')
    if (message.length > MAX_DETAIL_CHARS) message = `${message.slice(0, MAX_DETAIL_CHARS)}...`
    return ` - ${message}`
  } catch {
    return ''
  }
}

/** How long the caller will wait, in milliseconds, sent with every job. A job late in a
 *  tick gets only what the ones before it left, so a job that works to a fixed budget
 *  can be cut off halfway through; one that reads this can stop and save in time. */
export const CRON_BUDGET_HEADER = 'x-cactus-cron-budget-ms'

export interface CronCallResult {
  status: 'ran' | 'failed'
  detail?: string
}

// On a server under cactus-host the job is in this very process, so it is asked for on
// this site's own port. By the public address the call went out to the CDN and back in
// again, and a moment's trouble between the two failed a job on a site that was fine
// (HTTP 522). It also puts no CDN time limit on a long job.
function ownPort(): number | null {
  if (detectHostingProvider() !== 'server') return null
  const port = Number(process.env.PORT)
  return Number.isInteger(port) && port > 0 ? port : null
}

// node:http rather than fetch: fetch drops the Host header, and the proxy's gates and
// any address a job builds depend on it. Redirects are not followed, so one is reported
// as the failure it would be. The signal covers the body as well as the headers.
function requestOwnPort(port: number, siteUrl: string, path: string, headers: Record<string, string>, signal: AbortSignal): Promise<Response> {
  const { host } = new URL(siteUrl)
  return new Promise((resolve, reject) => {
    const req = http.request(
      // `localhost` is what cactus-host binds a site to. No agent: a kept-alive
      // connection could be one the server is closing just as the job is sent.
      {
        host: 'localhost',
        port,
        path,
        agent: false,
        signal,
        headers: { ...headers, host, 'x-forwarded-host': host, 'x-forwarded-proto': 'https' },
      },
      (res) => {
        const status = res.statusCode ?? 500
        const chunks: Buffer[] = []
        res.on('data', (chunk: Buffer) => {
          // Only a failure's answer is ever read.
          if (status >= 300) chunks.push(chunk)
        })
        res.on('end', () => resolve(new Response(chunks.length > 0 ? Buffer.concat(chunks) : null, { status })))
        res.on('error', reject)
      },
    )
    // node:http reports a timed-out signal as a bare "The operation was aborted".
    req.on('error', (err) => reject(signal.aborted && signal.reason instanceof Error ? signal.reason : err))
    req.end()
  })
}

/** Call one job on this site, with the same bearer token Vercel's own cron
 *  requests carry, and report what happened. Records nothing: stamping the run
 *  is the caller's business, and both callers stamp it BEFORE this is called so
 *  a job that hangs has still had its turn. */
export async function callCronJob(
  path: string,
  options: { siteUrl: string; secret: string; timeoutMs: number }
): Promise<CronCallResult> {
  try {
    const headers = {
      Authorization: `Bearer ${options.secret}`,
      [CRON_BUDGET_HEADER]: String(options.timeoutMs),
    }
    const signal = AbortSignal.timeout(options.timeoutMs)
    const port = ownPort()
    const res = port
      ? await requestOwnPort(port, options.siteUrl, path, headers, signal)
      : await fetch(`${options.siteUrl}${path}`, { headers, signal, cache: 'no-store' })
    if (!res.ok) return { status: 'failed', detail: `HTTP ${res.status}${await describeFailure(res)}` }
    // Nothing here reads a successful job's body, and an unread one holds its
    // connection open until the runtime gets round to collecting it.
    await res.body?.cancel().catch(() => {})
    return { status: 'ran' }
  } catch (err) {
    return { status: 'failed', detail: err instanceof Error ? err.message : String(err) }
  }
}

/** The two things a job cannot be called without, or the reason it cannot be.
 *  Both are deployment facts rather than anything the owner typed, so the
 *  message says which one is missing rather than "something went wrong". */
export function cronCallEnvironment(): { siteUrl: string; secret: string } | { error: string } {
  const secret = process.env.CRON_SECRET
  if (!secret) return { error: 'CRON_SECRET is not configured' }
  const siteUrl = getSiteUrlOrNull()
  if (!siteUrl) return { error: 'SITE_URL is not configured' }
  return { siteUrl, secret }
}
