import { describe, expect, it } from 'vitest'
import { makeRng } from '../rng'
import { TECHNIQUES, type Level, type TechniqueId } from '../techniques'
import { GENERATORS, generate } from './index'

const LEVELS: Level[] = [1, 2, 3, 4, 5]
const SEEDS = 200
const FAMILY = TECHNIQUES.filter((t) => t.family === 'add' || t.family === 'sub')

/** Techniques whose table row has no decoy: `shortcutFits` is always true. */
const NO_DECOY = new Set<TechniqueId>([
  'add.place-value',
  'add.decimals',
  'sub.equal-adjust',
  'sub.sequential',
  'sub.negative',
])

const decimals = (token: string): number => token.split('.')[1]?.length ?? 0

/** Independent reference: parse the ASCII expr and do the arithmetic on scaled integers. */
function reference(expr: string): { terms: string[]; value: number; dp: number } {
  const isSub = expr.includes('-')
  const terms = expr.split(isSub ? '-' : '+')
  const dp = Math.max(...terms.map(decimals))
  const ints = terms.map((t) => Math.round(Number(t) * 10 ** dp))
  const [first = 0, ...rest] = ints
  const scaled = isSub ? first - (rest[0] ?? 0) : ints.reduce((s, n) => s + n, 0)
  return { terms, value: scaled / 10 ** dp, dp }
}

describe.each(FAMILY.map((t) => [t.id]))('%s', (id) => {
  const techniqueId = id as TechniqueId
  const make = (level: Level, seed: number, decoy: boolean) =>
    GENERATORS[techniqueId]({ rng: makeRng(seed), level, decoy })

  it.each(LEVELS)('level %i: answer, prompt, explanation and flag are right', (level) => {
    for (let seed = 0; seed < SEEDS; seed++) {
      const decoy = level >= 2 && seed % 4 === 0
      const p = make(level, seed, decoy)
      const ref = reference(p.expr)

      expect(p.answer).toEqual({
        kind: 'number',
        value: ref.value,
        precision: ref.dp,
        mode: 'exact',
      })
      for (const term of ref.terms) expect(p.prompt).toContain(term)
      expect(p.prompt).toContain(p.expr.includes('-') ? '−' : '+')
      expect(p.expr).toMatch(/^[\d.+-]+$/)

      expect(p.explanation.length).toBeGreaterThanOrEqual(2)
      expect(p.explanation.length).toBeLessThanOrEqual(4)
      for (const step of p.explanation) expect(step.trim()).not.toBe('')

      expect(p.shortcutFits).toBe(NO_DECOY.has(techniqueId) ? true : !decoy)
    }
  })

  it('is deterministic per seed', () => {
    for (const level of LEVELS) {
      for (let seed = 0; seed < 20; seed++) {
        expect(make(level, seed, seed % 2 === 0)).toEqual(make(level, seed, seed % 2 === 0))
      }
    }
  })
})

/** Operands of a generated problem, as numbers. */
const run = (id: TechniqueId, level: Level, decoy: boolean, seed: number): number[] =>
  reference(GENERATORS[id]({ rng: makeRng(seed), level, decoy }).expr).terms.map(Number)

/** Distance up to the next multiple of 10 (0 for a multiple). */
const near = (n: number): number => (10 - (n % 10)) % 10

describe('add structure', () => {
  it('place-value always carries in the units column', () => {
    for (let seed = 0; seed < SEEDS; seed++) {
      const [a = 0, b = 0] = run('add.place-value', 2, false, seed)
      expect((a % 10) + (b % 10)).toBeGreaterThanOrEqual(10)
    }
  })

  it('round-compensate has an addend 1-3 below a round number, or 4-6 for a decoy', () => {
    for (let seed = 0; seed < SEEDS; seed++) {
      for (const decoy of [false, true]) {
        const [a = 0, b = 0] = run('add.round-compensate', 3, decoy, seed)
        const gaps = [a, b].map((n) => 100 * Math.ceil(n / 100) - n)
        const [lo, hi] = decoy ? ([4, 6] as const) : ([1, 3] as const)
        expect(gaps.some((g) => g >= lo && g <= hi)).toBe(true)
      }
    }
  })

  it('transfer has an addend within 4 below a round number, decoys have none', () => {
    for (let seed = 0; seed < SEEDS; seed++) {
      const [a = 0, b = 0] = run('add.transfer', 2, false, seed)
      expect(Math.min(near(a), near(b))).toBeLessThanOrEqual(4)
      const [c = 0, d = 0] = run('add.transfer', 2, true, seed)
      expect(near(c)).toBeGreaterThanOrEqual(5)
      expect([4, 5]).toContain(c % 10)
      expect(d).toBeGreaterThan(0)
    }
  })

  it('complements-list has 4-6 terms; decoys have no two terms summing to the target', () => {
    for (let seed = 0; seed < SEEDS; seed++) {
      for (const level of [2, 3] as const) {
        const target = level === 2 ? 10 : 100
        const good = run('add.complements-list', level, false, seed)
        expect(good.length).toBeGreaterThanOrEqual(4)
        expect(good.length).toBeLessThanOrEqual(6)
        const pairs = good.flatMap((x, i) => good.slice(i + 1).filter((y) => x + y === target))
        expect(pairs.length).toBeGreaterThanOrEqual(2)

        const bad = run('add.complements-list', level, true, seed)
        for (const [i, x] of bad.entries()) {
          for (const y of bad.slice(i + 1)) expect(x + y).not.toBe(target)
        }
      }
    }
  })

  it('decimals use 1 dp up to level 3 and 2 dp after', () => {
    expect(
      reference(GENERATORS['add.decimals']({ rng: makeRng(1), level: 3, decoy: false }).expr).dp,
    ).toBe(1)
    expect(
      reference(GENERATORS['add.decimals']({ rng: makeRng(1), level: 4, decoy: false }).expr).dp,
    ).toBe(2)
  })
})

describe('sub structure', () => {
  it('gap-count has a gap under 25, decoys a gap of 200 or more', () => {
    for (let seed = 0; seed < SEEDS; seed++) {
      const [a = 0, b = 0] = run('sub.gap-count', 3, false, seed)
      expect(a - b).toBeLessThan(25)
      const [c = 0, d = 0] = run('sub.gap-count', 3, true, seed)
      expect(c - d).toBeGreaterThanOrEqual(200)
    }
  })

  it('round-compensate subtrahend is 1-3 below a multiple of the base', () => {
    for (let seed = 0; seed < SEEDS; seed++) {
      const [, b = 0] = run('sub.round-compensate', 2, false, seed)
      expect(100 - (b % 100)).toBeLessThanOrEqual(3)
    }
  })

  it('sequential and equal-adjust never go negative; negative always does', () => {
    for (let seed = 0; seed < SEEDS; seed++) {
      for (const level of LEVELS) {
        const [a1 = 0, b1 = 0] = run('sub.sequential', level, false, seed)
        expect(a1).toBeGreaterThan(b1)
        const [a2 = 0, b2 = 0] = run('sub.equal-adjust', level, false, seed)
        expect(a2).toBeGreaterThan(b2)
        const [a3 = 0, b3 = 0] = run('sub.negative', level, false, seed)
        expect(a3).toBeLessThan(b3)
      }
    }
  })
})

describe('generate', () => {
  it('fills id, technique, family and level, and is deterministic', () => {
    const p = generate('sub.gap-count', 3, makeRng(5), 'seed-0')
    expect(p).toMatchObject({ id: 'seed-0', techniqueId: 'sub.gap-count', family: 'sub', level: 3 })
    expect(generate('sub.gap-count', 3, makeRng(5), 'seed-0')).toEqual(p)
  })

  it('never makes a decoy at level 1', () => {
    for (let seed = 0; seed < SEEDS; seed++) {
      expect(generate('add.round-compensate', 1, makeRng(seed), 'x').shortcutFits).toBe(true)
    }
  })

  it('makes a decoy about 20% of the time from level 2', () => {
    let decoys = 0
    for (let seed = 0; seed < 2000; seed++) {
      if (!generate('add.round-compensate', 2, makeRng(seed), 'x').shortcutFits) decoys++
    }
    expect(decoys / 2000).toBeGreaterThan(0.16)
    expect(decoys / 2000).toBeLessThan(0.24)
  })
})
