import { describe, expect, it } from 'vitest'
import type { Level, TechniqueId } from '../techniques'
import { decoyFor, expectShape, LEVELS, make, SEEDS } from './test-utils'

const WITH_DECOY: Record<string, boolean> = {
  'mul.convenient': false,
  'mul.partial-products': false,
  'mul.near-round': true,
  'mul.double-halve': true,
  'mul.ends-in-5': false,
  'mul.midpoint': true,
  'mul.square-near-base': true,
  'mul.near-base': true,
}

/** Operands of `a*b`. */
function factors(expr: string): [number, number] {
  const [a = '', b = ''] = expr.split('*')
  return [Number(a), Number(b)]
}

/** Every seed at one level: returns the factors and whether this was a decoy. */
function each(id: TechniqueId, level: Level, fn: (a: number, b: number, decoy: boolean) => void) {
  for (let seed = 0; seed < SEEDS; seed++) {
    const decoy = decoyFor(level, seed)
    const [a, b] = factors(make(id, level, seed, decoy).expr)
    fn(a, b, decoy)
  }
}

describe.each(Object.entries(WITH_DECOY))('%s', (id, hasDecoy) => {
  it.each(LEVELS)('level %i: product, prompt, steps and flag are right', (level) => {
    for (let seed = 0; seed < SEEDS; seed++) {
      const decoy = decoyFor(level, seed)
      const first = make(id as TechniqueId, level, seed, decoy)
      const [a, b] = factors(first.expr)
      const p = expectShape(id as TechniqueId, level, seed, decoy, hasDecoy, [String(a), String(b)])
      expect(p.answer).toEqual({ kind: 'number', value: a * b, precision: 0, mode: 'exact' })
      expect(p.expr).toMatch(/^\d+\*\d+$/)
      expect(p.prompt).toMatch(/[×²]/)
    }
  })
})

describe('mul.convenient', () => {
  it('uses the multipliers of the level', () => {
    each('mul.convenient', 1, (_, m) => expect([5, 9, 11]).toContain(m))
    each('mul.convenient', 2, (_, m) => expect([25, 99]).toContain(m))
    each('mul.convenient', 4, (_, m) => expect([25, 99, 125]).toContain(m))
  })
})

describe('mul.partial-products', () => {
  it('is 2x1 digits, then 3x1, then 2x2', () => {
    each('mul.partial-products', 1, (a, b) =>
      expect([String(a).length, String(b).length]).toEqual([2, 1]),
    )
    each('mul.partial-products', 2, (a, b) =>
      expect([String(a).length, String(b).length]).toEqual([3, 1]),
    )
    each('mul.partial-products', 3, (a, b) =>
      expect([String(a).length, String(b).length]).toEqual([2, 2]),
    )
  })
})

describe('mul.near-round', () => {
  it('multiplier is within 3 of a round number, or far from one for a decoy', () => {
    each('mul.near-round', 3, (_, m, decoy) => {
      const away = Math.abs(m - 100 * Math.round(m / 100))
      if (decoy) expect(away).toBeGreaterThanOrEqual(30)
      else expect(away).toBeLessThanOrEqual(3)
    })
    each('mul.near-round', 1, (_, m) =>
      expect(Math.abs(m - 10 * Math.round(m / 10))).toBeLessThanOrEqual(3),
    )
  })
})

describe('mul.double-halve', () => {
  it('has an even factor and a multiple of 5 (25 from level 3); a decoy has two odd factors', () => {
    each('mul.double-halve', 2, (a, b, decoy) => {
      expect(b % 5).toBe(0)
      if (decoy) expect([a % 2, b % 2]).toEqual([1, 1])
      else expect(a % 2).toBe(0)
    })
    each('mul.double-halve', 4, (a, b, decoy) => {
      expect(b % 25).toBe(0)
      if (!decoy) expect(a % 4).toBe(0)
    })
  })
})

describe('mul.ends-in-5', () => {
  it('squares a number ending in 5, two digits up to level 3 and three digits after', () => {
    each('mul.ends-in-5', 2, (a, b) => {
      expect(a).toBe(b)
      expect(a % 10).toBe(5)
      expect(String(a)).toHaveLength(a < 100 ? 2 : 3)
    })
    each('mul.ends-in-5', 4, (a) => expect(a).toBeGreaterThan(100))
  })
})

describe('mul.midpoint', () => {
  it('is symmetric around a multiple of 5; a decoy is not', () => {
    each('mul.midpoint', 3, (a, b, decoy) => {
      const symmetric = (a + b) % 2 === 0 && ((a + b) / 2) % 5 === 0
      expect(symmetric).toBe(!decoy)
      if (!decoy) expect((b - a) / 2).toBeLessThanOrEqual(5)
    })
  })
})

describe('mul.square-near-base', () => {
  it('is a base plus or minus d, with d up to 6 (12 or more for a decoy)', () => {
    const bases: [Level, number][] = [
      [3, 100],
      [4, 50],
      [5, 1000],
    ]
    for (const [level, base] of bases) {
      each('mul.square-near-base', level, (a, b, decoy) => {
        expect(a).toBe(b)
        const d = Math.abs(a - base)
        if (decoy) expect(d).toBeGreaterThanOrEqual(12)
        else expect(d).toBeLessThanOrEqual(6)
        if (!decoy) expect(d).toBeGreaterThanOrEqual(1)
      })
    }
  })
})

describe('mul.near-base', () => {
  it('has offsets on the same side of the base; only a decoy carries', () => {
    for (const [level, base] of [
      [4, 100],
      [5, 1000],
    ] as const) {
      each('mul.near-base', level, (a, b, decoy) => {
        const [x, y] = [a - base, b - base]
        expect(Math.sign(x)).toBe(Math.sign(y))
        expect(Math.sign(x)).not.toBe(0)
        const offsets = Math.abs(x * y)
        if (decoy) expect(offsets).toBeGreaterThanOrEqual(base)
        else expect(offsets).toBeLessThan(base)
        // The trick: cross-sum, then offsets product, joined, must equal the real product.
        expect((a + b - base) * base + x * y).toBe(a * b)
      })
    }
  })

  it('explains the carry in a decoy', () => {
    const p = make('mul.near-base', 4, 3, true)
    expect(p.explanation.join(' ')).toContain('carries')
  })
})
