import http from 'node:http'
import type { AddressInfo } from 'node:net'
import { afterEach, expect, it, vi } from 'vitest'
import { callCronJob, CRON_BUDGET_HEADER } from './run'

afterEach(() => {
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
})

it('tells the job how long the caller will wait', async () => {
  const fetchMock = vi.fn(async (_url: string, _init: RequestInit) => new Response('{}'))
  vi.stubGlobal('fetch', fetchMock)
  await callCronJob('/api/cron/x', { siteUrl: 'https://shop.example', secret: 's', timeoutMs: 34_000 })
  const headers = new Headers(fetchMock.mock.calls[0]?.[1].headers)
  expect(headers.get(CRON_BUDGET_HEADER)).toBe('34000')
  expect(headers.get('authorization')).toBe('Bearer s')
})

// A site under cactus-host, listening on its own port, that answers with `handler`.
async function onServer(handler: http.RequestListener, run: () => Promise<void>) {
  const server = http.createServer(handler)
  await new Promise<void>((resolve) => server.listen(0, 'localhost', resolve))
  vi.stubEnv('VERCEL', '')
  vi.stubEnv('CACTUS_HOSTING_PROVIDER', 'server')
  vi.stubEnv('PORT', String((server.address() as AddressInfo).port))
  const fetchMock = vi.fn()
  vi.stubGlobal('fetch', fetchMock)
  try {
    await run()
    expect(fetchMock).not.toHaveBeenCalled()
  } finally {
    server.closeAllConnections()
    await new Promise((resolve) => server.close(resolve))
  }
}

const call = (timeoutMs = 5_000) => callCronJob('/api/cron/x?mode=daily', { siteUrl: 'https://shop.example', secret: 's', timeoutMs })

it('asks its own port on a server, as the public address, without going out through the CDN', async () => {
  let seen: http.IncomingMessage | undefined
  await onServer((req, res) => { seen = req; res.end('{"ok":true}') }, async () => {
    expect(await call()).toEqual({ status: 'ran' })
  })
  expect(seen?.url).toBe('/api/cron/x?mode=daily')
  expect(seen?.headers).toMatchObject({ host: 'shop.example', 'x-forwarded-proto': 'https', authorization: 'Bearer s', [CRON_BUDGET_HEADER]: '5000' })
})

it("keeps a failing job's own reason on a server", async () => {
  await onServer((_req, res) => { res.statusCode = 500; res.end('{"error":"mailbox is full"}') }, async () => {
    expect(await call()).toEqual({ status: 'failed', detail: 'HTTP 500 - mailbox is full' })
  })
})

it('counts a redirect as a failure on a server', async () => {
  await onServer((_req, res) => { res.statusCode = 307; res.setHeader('location', '/login'); res.end() }, async () => {
    expect(await call()).toEqual({ status: 'failed', detail: 'HTTP 307' })
  })
})

it('stops waiting on a server when the time is up, headers sent or not', async () => {
  await onServer(() => {}, async () => {
    expect(await call(100)).toEqual({ status: 'failed', detail: expect.stringContaining('timeout') })
  })
  await onServer((_req, res) => { res.write('{') }, async () => {
    expect((await call(100)).status).toBe('failed')
  })
})
