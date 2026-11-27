import { describe, expect, it } from 'vitest'
import { router } from './router'

describe('router', () => {
  it('registers every top-level route', () => {
    const names = router.getRoutes().map((route) => route.name)
    expect(names).toEqual(expect.arrayContaining(['home', 'session', 'results', 'history']))
  })
})
