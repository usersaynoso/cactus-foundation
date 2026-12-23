import { afterEach, expect, it, vi } from 'vitest'
import { callCronJob, CRON_BUDGET_HEADER } from './run'

afterEach(() => vi.unstubAllGlobals())

it('tells the job how long the caller will wait', async () => {
  const fetchMock = vi.fn(async (_url: string, _init: RequestInit) => new Response('{}'))
  vi.stubGlobal('fetch', fetchMock)
  await callCronJob('/api/cron/x', { siteUrl: 'https://shop.example', secret: 's', timeoutMs: 34_000 })
  const headers = new Headers(fetchMock.mock.calls[0]?.[1].headers)
  expect(headers.get(CRON_BUDGET_HEADER)).toBe('34000')
  expect(headers.get('authorization')).toBe('Bearer s')
})
