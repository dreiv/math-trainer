import { describe, expect, it } from 'vitest'
import { techniqueStats, weakest } from './breakdown'
import type { Grade, TechniqueId } from './types'

const a = (techniqueId: TechniqueId, grade: Grade, timeMs = 1000) => ({
  techniqueId,
  grade,
  timeMs,
})

describe('techniqueStats', () => {
  it('counts attempts, right answers and the mean time of right answers', () => {
    const stats = techniqueStats([
      a('mul.midpoint', 'right', 2000),
      a('mul.midpoint', 'right', 4000),
      a('mul.midpoint', 'close', 9000),
      a('mul.midpoint', 'wrong', 9000),
      a('add.transfer', 'wrong'),
    ])
    expect(stats.map((s) => s.techniqueId)).toEqual(['add.transfer', 'mul.midpoint'])
    expect(stats[1]).toMatchObject({
      attempts: 4,
      rightCount: 2,
      rightPercent: 50,
      meanMsRight: 3000,
      guideSection: '7.5 Difference of squares',
    })
    expect(stats[0]).toMatchObject({ attempts: 1, rightPercent: 0, meanMsRight: null })
  })

  it('rounds the percent to one decimal and is empty without attempts', () => {
    const stats = techniqueStats([
      a('add.transfer', 'right'),
      a('add.transfer', 'wrong'),
      a('add.transfer', 'wrong'),
    ])
    expect(stats[0]?.rightPercent).toBe(33.3)
    expect(techniqueStats([])).toEqual([])
  })
})

describe('weakest', () => {
  const stats = techniqueStats([
    a('add.transfer', 'right'),
    a('mul.midpoint', 'wrong'),
    a('mul.near-base', 'wrong'),
    a('mul.near-base', 'wrong'),
    a('div.approx', 'close'),
    a('root.newton', 'right'),
  ])

  it('orders by right %, then more attempts, then title', () => {
    expect(weakest(stats, 3).map((s) => s.techniqueId)).toEqual([
      'mul.near-base',
      'div.approx',
      'mul.midpoint',
    ])
  })

  it('does not change its input and handles a short list', () => {
    const copy = [...stats]
    expect(weakest(stats, 10)).toHaveLength(5)
    expect(stats).toEqual(copy)
    expect(weakest([], 3)).toEqual([])
  })
})
