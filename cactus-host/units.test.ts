import { describe, expect, it } from 'vitest'
import { DEFAULT_CONFIG, parseConfig } from './config.ts'
import { hostWithSite } from './testing.ts'
import { buildStepArgs, cpusFromQuota, slotUnit } from './units.ts'

describe('build step limits', () => {
  const argsWith = (cpuQuota: string) => {
    const { host, site, paths } = hostWithSite()
    const config = { ...host.config, build: { ...host.config.build, cpuQuota } }
    return buildStepArgs(config, site, paths, '/srv/release', ['npm', 'run', 'build'])
  }

  it('sizes Next\'s worker pool from the CPU quota, not the machine', () => {
    expect(argsWith('400%')).toContain('--setenv=CACTUS_BUILD_CPUS=4')
    expect(argsWith('250%')).toContain('--setenv=CACTUS_BUILD_CPUS=2')
    expect(argsWith('50%')).toContain('--setenv=CACTUS_BUILD_CPUS=1')
  })

  it('leaves Next\'s default alone when the quota is not a percentage', () => {
    expect(argsWith('infinity').some((a) => a.startsWith('--setenv=CACTUS_BUILD_CPUS'))).toBe(false)
    expect(cpusFromQuota('')).toBeNull()
    expect(cpusFromQuota('4')).toBeNull()
  })

  it('keeps the unit alive after an out-of-memory kill so the build can retry', () => {
    const args = argsWith('400%')
    expect(args[args.indexOf('OOMPolicy=continue') - 1]).toBe('-p')
    // Settings before the command, never passed to it.
    expect(args.indexOf('OOMPolicy=continue')).toBeLessThan(args.indexOf('--'))
    expect(args.indexOf('--setenv=CACTUS_BUILD_CPUS=4')).toBeLessThan(args.indexOf('--'))
  })
})

function unitWith(perSite: unknown): string {
  const { host, site, paths } = hostWithSite()
  const config = { ...host.config, site: parseConfig({ site: { perSite } }).site }
  return slotUnit(config, site, paths, 'a')
}

describe('per-site tuning', () => {
  it('changes nothing for a site with none', () => {
    const { host, site, paths } = hostWithSite()
    expect(host.config.site.perSite).toEqual({})
    const unit = slotUnit(host.config, site, paths, 'a')
    expect(unit).not.toContain('MALLOC_ARENA_MAX')
    expect(unit).not.toContain('MemoryHigh')
  })

  it('writes both settings into the named site only', () => {
    const unit = unitWith({ shop: { mallocArenaMax: 2, memoryHigh: '2600M' } })
    expect(unit).toContain('Environment=MALLOC_ARENA_MAX=2\n')
    expect(unit).toContain('MemoryHigh=2600M\n')
    expect(unitWith({ other: { mallocArenaMax: 2 } })).not.toContain('MALLOC_ARENA_MAX')
  })

  it('takes either setting alone', () => {
    expect(unitWith({ shop: { mallocArenaMax: 2 } })).not.toContain('MemoryHigh')
    expect(unitWith({ shop: { memoryHigh: '2G' } })).not.toContain('MALLOC_ARENA_MAX')
  })

  it('defaults to no per-site settings on a config that predates them', () => {
    expect(parseConfig({ site: { memoryMax: '4G' } }).site.perSite).toEqual({})
    expect(DEFAULT_CONFIG.site.perSite).toEqual({})
  })

  it('refuses a mistake at start-up rather than half-honouring it', () => {
    const parse = (perSite: unknown, memoryMax = '3G') => () => parseConfig({ site: { memoryMax, perSite } })
    expect(parse('nope')).toThrow('must be an object')
    expect(parse({ shop: 2 })).toThrow('must be an object')
    expect(parse({ shop: { mallocArenaMax: 0 } })).toThrow('site.perSite.shop.mallocArenaMax')
    expect(parse({ shop: { mallocArenaMax: '2' } })).toThrow('site.perSite.shop.mallocArenaMax')
    expect(parse({ shop: { memoryHigh: 'lots' } })).toThrow('site.perSite.shop.memoryHigh')
    expect(parse({ shop: { memoryHigh: '3G' } })).toThrow('must be below site.memoryMax')
    expect(parse({ shop: { memoryHigh: '4000M' } })).toThrow('must be below site.memoryMax')
    expect(parse({ shop: { mallocArenaMaxx: 2 } })).toThrow('is not a setting')
    expect(parse({ shop: { memoryHigh: '4G' } }, 'infinity')).not.toThrow()
  })
})
