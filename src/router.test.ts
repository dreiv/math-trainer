import { describe, expect, it } from 'vitest'
import { router } from './router'

const title = (name: string) => router.getRoutes().find((r) => r.name === name)?.meta.title

describe('router', () => {
  it('registers every top-level route', () => {
    const names = router.getRoutes().map((route) => route.name)
    expect(names).toEqual(
      expect.arrayContaining(['home', 'session', 'results', 'history', 'guide']),
    )
  })

  it('gives every page except home a title', () => {
    expect(title('home')).toBeUndefined()
    expect(title('session')).toBe('Practice')
    expect(title('results')).toBe('Results')
    expect(title('history')).toBe('History')
    expect(title('guide')).toBe('Guide')
  })

  it('sends an unknown path to Home', async () => {
    await router.push('/no/such/page')
    expect(router.currentRoute.value.name).toBe('home')
    expect(router.currentRoute.value.fullPath).toBe('/')
  })
})
