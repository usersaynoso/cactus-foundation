import { afterEach, describe, expect, it, vi } from 'vitest'

// Next runs one copy of lib/db/prisma.ts per server bundle. vi.resetModules() stands in
// for that: a second import is a second copy, and it must reuse the first one's client.

type Scope = typeof globalThis & { prisma?: unknown }

describe('the shared Prisma client', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
    vi.resetModules()
    delete (globalThis as Scope).prisma
  })

  it('is one client per process in production, however many bundles load it', async () => {
    vi.stubEnv('NODE_ENV', 'production')
    vi.stubEnv('DATABASE_URL', 'postgresql://u:p@localhost:5432/db')
    delete (globalThis as Scope).prisma
    vi.resetModules()
    const first = await import('./prisma')
    vi.resetModules()
    const second = await import('./prisma')
    expect(second).not.toBe(first)
    expect(second.prisma).toBe(first.prisma)
  })
})
