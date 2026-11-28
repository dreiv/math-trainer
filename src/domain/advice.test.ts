import { describe, expect, it } from 'vitest'
import { levelAdvice } from './advice'

describe('levelAdvice', () => {
  it('raises the level after a strong session of at least 8 problems', () => {
    expect(levelAdvice(90, 8, 3)).toEqual({ kind: 'raise', level: 4 })
  })

  it('stays when the session was strong but short', () => {
    expect(levelAdvice(100, 7, 3)).toEqual({ kind: 'stay', level: 3 })
  })

  it('lowers the level below 60 %, but never below 1', () => {
    expect(levelAdvice(50, 10, 3)).toEqual({ kind: 'lower', level: 2 })
    expect(levelAdvice(50, 10, 1)).toEqual({ kind: 'stay', level: 1 })
  })

  it('stays in between', () => {
    expect(levelAdvice(75, 10, 2)).toEqual({ kind: 'stay', level: 2 })
  })

  it('reports the top level once 90 % is reached there, whatever the length', () => {
    expect(levelAdvice(95, 8, 5)).toEqual({ kind: 'top' })
    expect(levelAdvice(90, 3, 5)).toEqual({ kind: 'top' })
    expect(levelAdvice(89, 10, 5)).toEqual({ kind: 'stay', level: 5 })
  })
})
