import { describe, expect, it } from 'vitest'
import type { Level, TechniqueId } from '../techniques'
import { estimate } from './root-util'
import { decoyFor, expectShape, LEVELS, make, SEEDS } from './test-utils'

/** The radicand written in the expr: `sqrt(50)` gives 50, `cbrt(130)` gives 130. */
function radicand(expr: string): number {
  const m = /^(?:sqrt|cbrt)\((\d+)\)$/.exec(expr)
  if (!m) throw new Error(`unexpected expr ${expr}`)
  return Number(m[1])
}

/** Run `check` on the problem of every level (from `minLevel`) and seed, with the decoy flag the framework would use. */
function each(
  id: TechniqueId,
  hasDecoy: boolean,
  check: (n: number, level: Level, decoy: boolean, seed: number) => void,
  levels: Level[] = LEVELS,
): void {
  for (const level of levels) {
    for (let seed = 0; seed < SEEDS; seed++) {
      const decoy = hasDecoy && decoyFor(level, seed)
      const p = expectShape(id, level, seed, decoy, hasDecoy, [])
      const n = radicand(p.expr)
      expect(p.prompt).toContain(String(n))
      check(n, level, decoy, seed)
    }
  }
}

const answerValue = (id: TechniqueId, level: Level, seed: number, decoy = false): number => {
  const { answer } = make(id, level, seed, decoy)
  if (answer.kind !== 'number') throw new Error('expected a number answer')
  return answer.value
}

const roundedTrue = (x: number): number => Math.round(x * 100) / 100

describe('estimate()', () => {
  it('rounds the true value to the precision and marks it as an estimate', () => {
    expect(estimate(Math.sqrt(50))).toEqual({
      kind: 'number',
      value: 7.07,
      precision: 2,
      mode: 'estimate',
    })
    expect(estimate(Math.cbrt(130), 1)).toEqual({
      kind: 'number',
      value: 5.1,
      precision: 1,
      mode: 'estimate',
    })
  })
})

describe('root.perfect', () => {
  it('is an exact integer root within the level cap', () => {
    const cap = { 1: 15, 2: 25, 3: 25, 4: 35, 5: 50 }
    each('root.perfect', false, (n, level, _d, seed) => {
      const a = Math.sqrt(n)
      expect(Number.isInteger(a)).toBe(true)
      expect(a % 10).not.toBe(0) // a multiple of ten has nothing to bound
      expect(a).toBeLessThanOrEqual(cap[level])
      expect(answerValue('root.perfect', level, seed)).toBe(a)
    })
  })

  it('bounds the root between multiples of ten and uses the last digit', () => {
    const steps = make('root.perfect', 2, 3, false).explanation
    expect(steps[0]).toMatch(/is between \d+ and \d+/)
    expect(steps[1]).toMatch(/ends in \d, so the root ends in \d( or \d)?\./)
  })
})

describe('root.simplify', () => {
  it('writes n = c² × r with r square-free and answers c√r', () => {
    const allowed = new Set([2, 3, 5, 6, 7, 10, 11, 13, 14, 15])
    for (const level of LEVELS) {
      for (let seed = 0; seed < SEEDS; seed++) {
        const p = expectShape('root.simplify', level, seed, false, true, [])
        if (p.answer.kind !== 'radical') throw new Error('expected a radical')
        const { coeff, radicand: r } = p.answer
        expect(allowed.has(r)).toBe(true)
        expect(coeff).toBeGreaterThanOrEqual(2)
        expect(radicand(p.expr)).toBe(coeff ** 2 * r)
        expect(p.explanation.at(-1)).toContain(`${coeff}√${r}`)
      }
    }
  })

  it('decoy: a square-free n stays as 1√n and says what to do', () => {
    for (const level of [2, 3, 4, 5] as const) {
      for (let seed = 0; seed < SEEDS; seed++) {
        const p = expectShape('root.simplify', level, seed, true, true, [])
        expect(p.shortcutFits).toBe(false)
        if (p.answer.kind !== 'radical') throw new Error('expected a radical')
        const n = radicand(p.expr)
        expect(p.answer).toEqual({ kind: 'radical', coeff: 1, radicand: n })
        for (let c = 2; c * c <= n; c++) expect(n % (c * c)).not.toBe(0)
        expect(p.explanation.join(' ')).toContain('no perfect square divides it')
      }
    }
  })
})

describe('root.cube-perfect', () => {
  it('is an exact integer cube root within the level cap', () => {
    each('root.cube-perfect', false, (n, level, _d, seed) => {
      const a = Math.round(Math.cbrt(n))
      expect(a ** 3).toBe(n)
      expect(a).toBeLessThanOrEqual(level >= 4 ? 20 : 12)
      expect(answerValue('root.cube-perfect', level, seed)).toBe(a)
    })
  })
})

describe('root.near-square', () => {
  it('has k ≤ a/2 and the answer is the true root rounded to 2 decimals', () => {
    each('root.near-square', true, (n, level, decoy, seed) => {
      const a = Math.round(Math.sqrt(n))
      const k = Math.abs(n - a * a)
      if (decoy) expect(k).toBeGreaterThan(a / 2)
      else expect(k).toBeLessThanOrEqual(a / 2)
      expect(k).toBeGreaterThanOrEqual(1)
      expect(answerValue('root.near-square', level, seed, decoy)).toBe(roundedTrue(Math.sqrt(n)))
      if (!decoy) expect(Math.abs(a + (n - a * a) / (2 * a) - Math.sqrt(n))).toBeLessThan(0.005)
    })
  })

  it('decoy: names the Newton step; normal: only the first correction', () => {
    const decoy = make('root.near-square', 3, 1, true)
    expect(decoy.shortcutFits).toBe(false)
    expect(decoy.explanation.join(' ')).toContain('Newton')
    expect(make('root.near-square', 3, 1, false).explanation.join(' ')).not.toContain('Newton')
  })

  it('shows the arithmetic of the first correction (√50)', () => {
    for (let seed = 0; seed < 20000; seed++) {
      const p = make('root.near-square', 3, seed, false)
      if (p.expr !== 'sqrt(50)') continue
      expect(p.explanation).toEqual([
        'Nearest square: 7² = 49.',
        '50 − 49 = 1, so 50 is 1 above 49.',
        '7 + 1/14 ≈ 7.071, so √50 ≈ 7.07.',
      ])
      return
    }
    throw new Error('√50 never generated')
  })
})

describe('root.scaled', () => {
  it('is m × 100 or m × 10000 with a non-square m, the big scale only at level 5', () => {
    const seen = new Set<number>()
    each('root.scaled', false, (n, level, _d, seed) => {
      const scale = n % 10000 === 0 && n / 10000 >= 2 && n / 10000 <= 99 ? 10000 : 100
      const m = n / scale
      expect(Number.isInteger(m)).toBe(true)
      expect(m).toBeGreaterThanOrEqual(2)
      expect(m).toBeLessThanOrEqual(99)
      expect(Number.isInteger(Math.sqrt(m))).toBe(false)
      if (level < 5) expect(n).toBeLessThanOrEqual(9900)
      if (level === 5 && n > 9900) seen.add(n)
      expect(answerValue('root.scaled', level, seed)).toBe(roundedTrue(Math.sqrt(n)))
    })
    expect(seen.size).toBeGreaterThan(0)
  })
})

describe('root.newton', () => {
  it('is a² + k with a/2 < k ≤ a', () => {
    each('root.newton', false, (n, level, _d, seed) => {
      const a = Math.floor(Math.sqrt(n))
      const k = n - a * a
      expect(k).toBeGreaterThan(a / 2)
      expect(k).toBeLessThanOrEqual(a)
      expect(answerValue('root.newton', level, seed)).toBe(roundedTrue(Math.sqrt(n)))
    })
  })

  it('names both the first correction and the Newton step', () => {
    const steps = make('root.newton', 4, 9, false).explanation.join(' ')
    expect(steps).toContain('First correction')
    expect(steps).toContain('One Newton step')
  })
})

describe('root.cube-estimate', () => {
  it('is a³ ± k with k ≤ a²/3 and the true cube root rounded to 2 decimals', () => {
    each('root.cube-estimate', false, (n, level, _d, seed) => {
      const a = Math.round(Math.cbrt(n))
      const k = Math.abs(n - a ** 3)
      expect(k).toBeGreaterThanOrEqual(1)
      expect(k).toBeLessThanOrEqual((a * a) / 3)
      expect(answerValue('root.cube-estimate', level, seed)).toBe(roundedTrue(Math.cbrt(n)))
      expect(Math.abs(a + (n - a ** 3) / (3 * a * a) - Math.cbrt(n))).toBeLessThan(0.005)
    })
  })

  it('goes both above and below the cube', () => {
    const words = new Set<string>()
    for (let seed = 0; seed < 50; seed++) {
      words.add(
        /above|below/.exec(make('root.cube-estimate', 5, seed, false).explanation[1] ?? '')?.[0] ??
          '',
      )
    }
    expect(words).toEqual(new Set(['above', 'below']))
  })
})
