import { describe, expect, it } from 'vitest'
import { grade, levelHint, parseGiven, points, sessionScore } from './grading'
import type { Answer } from './types'

const exact = (value: number, precision = 0): Answer => ({
  kind: 'number',
  value,
  precision,
  mode: 'exact',
})
const estimate = (value: number, precision = 2): Answer => ({
  kind: 'number',
  value,
  precision,
  mode: 'estimate',
})
const radical = (coeff: number, radicand: number): Answer => ({ kind: 'radical', coeff, radicand })

describe('grade: no input', () => {
  it('returns null when nothing was typed', () => {
    expect(grade(exact(10), null)).toBeNull()
    expect(grade(estimate(7.07), null)).toBeNull()
    expect(grade(radical(6, 2), null)).toBeNull()
  })
})

describe('grade: exact numbers', () => {
  it('is right for the exact value', () => {
    const result = grade(exact(2496), 2496)
    expect(result?.grade).toBe('right')
    expect(result?.error).toBe(0)
    expect(result?.relError).toBe(0)
  })

  it('is right for a tiny float difference', () => {
    expect(grade(exact(29.4, 1), 29.4 + 1e-12)?.grade).toBe('right')
  })

  it('is close within 5 percent, with the boundary included', () => {
    expect(grade(exact(100), 103)?.grade).toBe('close')
    expect(grade(exact(100), 105)?.grade).toBe('close')
    expect(grade(exact(100), 95)?.grade).toBe('close')
    expect(grade(exact(100), 105.5)?.grade).toBe('wrong')
  })

  it('reports error and relative error', () => {
    const result = grade(exact(2496), 2500)
    expect(result?.error).toBe(4)
    expect(result?.relError).toBeCloseTo(4 / 2496, 12)
  })

  it('uses the small-value floor of one unit in the last place', () => {
    expect(grade(exact(6), 5)?.grade).toBe('close')
    expect(grade(exact(6), 7)?.grade).toBe('close')
    expect(grade(exact(6), 4.9)?.grade).toBe('wrong')
    expect(grade(exact(29.4, 1), 29.5)?.grade).toBe('close')
  })

  it('is wrong when far off', () => {
    expect(grade(exact(2496), 2000)?.grade).toBe('wrong')
  })

  it('handles negative values', () => {
    expect(grade(exact(-37), -37)?.grade).toBe('right')
    expect(grade(exact(-37), -38)?.grade).toBe('close')
    expect(grade(exact(-37), 37)?.grade).toBe('wrong')
  })

  it('has no relative error for a value of 0', () => {
    expect(grade(exact(0), 0)?.relError).toBeNull()
    expect(grade(exact(0), 1)?.grade).toBe('close')
    expect(grade(exact(0), 1)?.relError).toBeNull()
  })
})

describe('grade: estimates', () => {
  it('is right when it rounds to the same value (precision 2)', () => {
    expect(grade(estimate(7.07), 7.07)?.grade).toBe('right')
    expect(grade(estimate(7.07), 7.075)?.grade).toBe('right')
  })

  it('is close within three units of the last place', () => {
    expect(grade(estimate(7.07), 7.08)?.grade).toBe('close')
    expect(grade(estimate(7.07), 7.1)?.grade).toBe('close')
  })

  it('is wrong beyond that (sqrt 50 given as 7.0 or 7.11)', () => {
    expect(grade(estimate(7.07), 7.0)?.grade).toBe('wrong')
    expect(grade(estimate(7.07), 7.11)?.grade).toBe('wrong')
  })

  it('works with precision 1', () => {
    expect(grade(estimate(41.7, 1), 41.7)?.grade).toBe('right')
    expect(grade(estimate(41.7, 1), 41.9)?.grade).toBe('close')
    expect(grade(estimate(41.7, 1), 42.1)?.grade).toBe('wrong')
  })
})

describe('grade: radicals', () => {
  it('is right for the fully simplified form', () => {
    expect(grade(radical(6, 2), { coeff: 6, radicand: 2 })?.grade).toBe('right')
  })

  it('is close for a correct but unsimplified form', () => {
    const result = grade(radical(6, 2), { coeff: 2, radicand: 18 })
    expect(result?.grade).toBe('close')
    expect(result?.error).toBeCloseTo(0, 9)
    expect(grade(radical(6, 2), { coeff: 1, radicand: 72 })?.grade).toBe('close')
  })

  it('is wrong for a different value, with numeric errors', () => {
    const result = grade(radical(6, 2), { coeff: 5, radicand: 2 })
    expect(result?.grade).toBe('wrong')
    expect(result?.error).toBeCloseTo(-Math.SQRT2, 9)
    expect(result?.relError).toBeCloseTo(1 / 6, 9)
    expect(grade(radical(6, 2), { coeff: 6, radicand: 3 })?.grade).toBe('wrong')
  })

  it('is wrong when the given kind does not match the answer kind', () => {
    expect(grade(radical(6, 2), 8.49)).toEqual({ grade: 'wrong', error: null, relError: null })
    expect(grade(exact(10), { coeff: 10, radicand: 1 })?.grade).toBe('wrong')
  })
})

describe('parseGiven: numbers', () => {
  it('parses plain, padded, comma and unicode-minus input', () => {
    expect(parseGiven('2496', 'number')).toBe(2496)
    expect(parseGiven('  12 ', 'number')).toBe(12)
    expect(parseGiven('7,07', 'number')).toBe(7.07)
    expect(parseGiven('\u22125', 'number')).toBe(-5)
    expect(parseGiven('-5.5', 'number')).toBe(-5.5)
    expect(parseGiven('-0', 'number')).toBe(0)
  })

  it('returns null for empty input', () => {
    expect(parseGiven('', 'number')).toBeNull()
    expect(parseGiven('   ', 'number')).toBeNull()
  })

  it('rejects anything else', () => {
    for (const raw of ['abc', '1e3', '1.', '.5', '--1', '5 5', '+3', '6√2', '1,000.5']) {
      expect(parseGiven(raw, 'number')).toEqual({ error: 'invalid' })
    }
  })
})

describe('parseGiven: radicals', () => {
  it('accepts the documented spellings', () => {
    expect(parseGiven('6√2', 'radical')).toEqual({ coeff: 6, radicand: 2 })
    expect(parseGiven('6r2', 'radical')).toEqual({ coeff: 6, radicand: 2 })
    expect(parseGiven('6 sqrt 2', 'radical')).toEqual({ coeff: 6, radicand: 2 })
    expect(parseGiven('6 SQRT 2', 'radical')).toEqual({ coeff: 6, radicand: 2 })
    expect(parseGiven('6 √ 2', 'radical')).toEqual({ coeff: 6, radicand: 2 })
  })

  it('treats a missing coefficient as 1', () => {
    expect(parseGiven('√72', 'radical')).toEqual({ coeff: 1, radicand: 72 })
    expect(parseGiven('1√72', 'radical')).toEqual({ coeff: 1, radicand: 72 })
  })

  it('treats a plain integer as coefficient with radicand 1', () => {
    expect(parseGiven('9', 'radical')).toEqual({ coeff: 9, radicand: 1 })
  })

  it('returns null for empty input', () => {
    expect(parseGiven('  ', 'radical')).toBeNull()
  })

  it('rejects anything else', () => {
    for (const raw of ['6√', '√', '0√2', '6√0', '0', '-6√2', '6.5√2', '6,5√2', 'abc', '6√2√3']) {
      expect(parseGiven(raw, 'radical')).toEqual({ error: 'invalid' })
    }
  })
})

describe('points and sessionScore', () => {
  it('scores right 1, close 0.5, wrong 0', () => {
    expect(points('right')).toBe(1)
    expect(points('close')).toBe(0.5)
    expect(points('wrong')).toBe(0)
  })

  it('summarises a mixed session', () => {
    const score = sessionScore([
      { grade: 'right', timeMs: 1000 },
      { grade: 'right', timeMs: 3000 },
      { grade: 'close', timeMs: 5000 },
      { grade: 'wrong', timeMs: 2000 },
    ])
    expect(score).toEqual({
      points: 2.5,
      total: 4,
      percent: 62.5,
      rightCount: 2,
      closeCount: 1,
      wrongCount: 1,
      medianMsRight: 2000,
    })
  })

  it('uses the middle value as the median for an odd number of right answers', () => {
    const score = sessionScore([
      { grade: 'right', timeMs: 1000 },
      { grade: 'right', timeMs: 9000 },
      { grade: 'right', timeMs: 3000 },
    ])
    expect(score.medianMsRight).toBe(3000)
  })

  it('rounds the percent to one decimal', () => {
    const score = sessionScore([
      { grade: 'right', timeMs: 1 },
      { grade: 'right', timeMs: 1 },
      { grade: 'wrong', timeMs: 1 },
    ])
    expect(score.percent).toBe(66.7)
  })

  it('has no median when nothing was right', () => {
    expect(sessionScore([{ grade: 'wrong', timeMs: 4000 }]).medianMsRight).toBe(0)
  })

  it('returns all zeros for an empty session', () => {
    expect(sessionScore([])).toEqual({
      points: 0,
      total: 0,
      percent: 0,
      rightCount: 0,
      closeCount: 0,
      wrongCount: 0,
      medianMsRight: 0,
    })
  })
})

describe('levelHint', () => {
  it('raises one level at 90 percent or more over at least 8 problems', () => {
    expect(levelHint(95, 10, 2)).toEqual({ action: 'raise', level: 3 })
    expect(levelHint(90, 8, 2)).toEqual({ action: 'raise', level: 3 })
  })

  it('stays at the top level', () => {
    expect(levelHint(100, 10, 5)).toEqual({ action: 'stay', level: 5 })
  })

  it('stays when the session was too short or the score too low to raise', () => {
    expect(levelHint(95, 7, 2)).toEqual({ action: 'stay', level: 2 })
    expect(levelHint(89.9, 10, 2)).toEqual({ action: 'stay', level: 2 })
  })

  it('lowers below 60 percent, never below level 1', () => {
    expect(levelHint(59.9, 10, 3)).toEqual({ action: 'lower', level: 2 })
    expect(levelHint(50, 3, 3)).toEqual({ action: 'lower', level: 2 })
    expect(levelHint(40, 10, 1)).toEqual({ action: 'stay', level: 1 })
  })

  it('stays between 60 and 90 percent', () => {
    expect(levelHint(60, 10, 3)).toEqual({ action: 'stay', level: 3 })
    expect(levelHint(75, 20, 3)).toEqual({ action: 'stay', level: 3 })
  })
})
