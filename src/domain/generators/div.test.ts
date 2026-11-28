import { describe, expect, it } from 'vitest'
import type { Level, TechniqueId } from '../techniques'
import { decimals, decoyFor, expectShape, LEVELS, make, scaled, SEEDS } from './test-utils'

const WITH_DECOY: Record<string, boolean> = {
  'div.missing-factor': false,
  'div.remainder': false,
  'div.factor-divisor': true,
  'div.scale-ratio': true,
  'div.decimal-scale': false,
  'div.approx': false,
}

/** Operands of `p/d`, `mod(p,d)` or a decimal division, as integers at a common scale. */
function operands(expr: string): { p: number; d: number; dp: number; tokens: string[] } {
  const tokens = (expr.startsWith('mod(') ? expr.slice(4, -1).split(',') : expr.split('/')).map(
    (t) => t,
  )
  const dp = Math.max(...tokens.map(decimals))
  const [p = 0, d = 0] = tokens.map((t) => scaled(t, dp))
  return { p, d, dp, tokens }
}

function each(
  id: TechniqueId,
  level: Level,
  fn: (o: ReturnType<typeof operands>, decoy: boolean, seed: number) => void,
) {
  for (let seed = 0; seed < SEEDS; seed++) {
    const decoy = decoyFor(level, seed)
    fn(operands(make(id, level, seed, decoy).expr), decoy, seed)
  }
}

const isPrime = (n: number) =>
  n > 1 && Array.from({ length: n - 2 }, (_, i) => i + 2).every((k) => n % k !== 0)

describe.each(Object.entries(WITH_DECOY))('%s', (id, hasDecoy) => {
  it.each(LEVELS)('level %i: quotient, prompt, steps and flag are right', (level) => {
    for (let seed = 0; seed < SEEDS; seed++) {
      const decoy = decoyFor(level, seed)
      const { p, d, tokens } = operands(make(id as TechniqueId, level, seed, decoy).expr)
      const problem = expectShape(id as TechniqueId, level, seed, decoy, hasDecoy, tokens)
      if (id === 'div.remainder') {
        expect(problem.prompt).toBe(`Remainder of ${tokens[0]} ÷ ${tokens[1]}`)
        expect(problem.answer).toEqual({
          kind: 'number',
          value: p % d,
          precision: 0,
          mode: 'exact',
        })
      } else if (id === 'div.approx') {
        const value = Math.round((p / d) * 10) / 10
        expect(problem.answer).toEqual({ kind: 'number', value, precision: 1, mode: 'estimate' })
        expect(problem.prompt).toMatch(/^Estimate .* \(1 decimal\)$/)
      } else if (id === 'div.scale-ratio' && !decoy) {
        expect(problem.answer.kind).toBe('number')
        if (problem.answer.kind === 'number') {
          expect(problem.answer.value).toBe(p / d)
          expect(problem.answer.precision).toBeLessThanOrEqual(3)
          expect(problem.answer.mode).toBe('exact')
        }
      } else {
        expect(p % d).toBe(0) // exact division: remainder 0
        expect(problem.answer).toEqual({
          kind: 'number',
          value: p / d,
          precision: 0,
          mode: 'exact',
        })
      }
    }
  })
})

describe('div.missing-factor', () => {
  it('divisor grows with the level', () => {
    each('div.missing-factor', 1, ({ d }) => expect(d).toBeLessThanOrEqual(12))
    each('div.missing-factor', 2, ({ d }) => expect(d).toBeGreaterThanOrEqual(12))
    each('div.missing-factor', 3, ({ d }) => expect(d).toBeLessThanOrEqual(99))
  })
})

describe('div.remainder', () => {
  it('never has remainder 0', () => {
    for (const level of LEVELS)
      each('div.remainder', level, ({ p, d }) => expect(p % d).toBeGreaterThan(0))
  })
})

describe('div.factor-divisor', () => {
  it('divisor is a product of two single digits; a decoy divisor is prime', () => {
    each('div.factor-divisor', 3, ({ d }, decoy) => {
      if (decoy) return expect(isPrime(d)).toBe(true)
      const pairs = [2, 3, 4, 5, 6, 7, 8, 9].filter((f) => d % f === 0 && d / f >= 2 && d / f <= 9)
      expect(pairs.length).toBeGreaterThan(0)
      expect(d).toBeGreaterThanOrEqual(12)
    })
  })
})

describe('div.scale-ratio', () => {
  it('divides by 5, 25, 50, 125 or 250 with a terminating answer; a decoy divides by an awkward number', () => {
    each('div.scale-ratio', 3, ({ d }, decoy) => {
      if (decoy) expect([13, 17, 19, 23]).toContain(d)
      else expect([5, 25, 50, 125, 250]).toContain(d)
    })
  })

  it('reports only the decimals needed', () => {
    const p = make('div.scale-ratio', 3, 2, false)
    expect(p.answer.kind === 'number' && p.answer.precision).toBe(
      decimals(String((p.answer as { value: number }).value)),
    )
  })
})

describe('div.decimal-scale', () => {
  it('has decimal operands and an integer quotient', () => {
    for (const level of [4, 5] as const) {
      each('div.decimal-scale', level, ({ p, d, dp }, _, seed) => {
        expect(dp).toBeGreaterThan(0)
        expect(p % d).toBe(0)
        expect(make('div.decimal-scale', level, seed, false).prompt).toContain('÷')
      })
    }
  })
})

describe('div.approx', () => {
  it('divisor is within 2 of an anchor that divides the dividend', () => {
    for (const level of [4, 5] as const) {
      each('div.approx', level, ({ p, d }) => {
        const anchors = [20, 25, 30, 40, 50, 60, 75, 80, 90]
        expect(anchors.some((c) => Math.abs(d - c) <= 2 && p % c === 0)).toBe(true)
      })
    }
  })
})
