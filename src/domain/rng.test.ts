import { describe, expect, it } from 'vitest'
import { chance, int, makeRng, pick, shuffle } from './rng'

const draw = (seed: number, n: number): number[] => {
  const rng = makeRng(seed)
  return Array.from({ length: n }, () => int(rng, 0, 1_000_000))
}

describe('makeRng', () => {
  it('gives the same sequence for the same seed', () => {
    expect(draw(42, 50)).toEqual(draw(42, 50))
  })

  it('gives different sequences for different seeds', () => {
    expect(draw(1, 20)).not.toEqual(draw(2, 20))
  })

  it('does not correlate the first draws of consecutive seeds', () => {
    let low = 0
    for (let seed = 0; seed < 2000; seed++) if (int(makeRng(seed), 0, 999_999) < 200_000) low++
    expect(low / 2000).toBeGreaterThan(0.16)
    expect(low / 2000).toBeLessThan(0.24)
  })

  it('advances on every call', () => {
    const values = draw(7, 20)
    expect(new Set(values).size).toBeGreaterThan(1)
  })
})

describe('int', () => {
  it('stays inside the bounds and reaches both ends', () => {
    const rng = makeRng(3)
    const seen = new Set<number>()
    for (let i = 0; i < 500; i++) {
      const n = int(rng, 4, 9)
      expect(n).toBeGreaterThanOrEqual(4)
      expect(n).toBeLessThanOrEqual(9)
      seen.add(n)
    }
    expect(seen).toEqual(new Set([4, 5, 6, 7, 8, 9]))
  })

  it('returns the only value of a one-value range', () => {
    expect(int(makeRng(1), 5, 5)).toBe(5)
  })
})

describe('pick', () => {
  it('returns an element of the array', () => {
    const rng = makeRng(5)
    for (let i = 0; i < 50; i++) expect(['a', 'b', 'c']).toContain(pick(rng, ['a', 'b', 'c']))
  })

  it('throws on an empty array', () => {
    expect(() => pick(makeRng(1), [])).toThrow()
  })
})

describe('chance', () => {
  it('is never true at 0 and always true at 1', () => {
    const rng = makeRng(9)
    for (let i = 0; i < 200; i++) {
      expect(chance(rng, 0)).toBe(false)
      expect(chance(rng, 1)).toBe(true)
    }
  })

  it('is close to p over many draws', () => {
    const rng = makeRng(11)
    let hits = 0
    for (let i = 0; i < 5000; i++) if (chance(rng, 0.2)) hits++
    expect(hits / 5000).toBeGreaterThan(0.17)
    expect(hits / 5000).toBeLessThan(0.23)
  })
})

describe('shuffle', () => {
  it('keeps the same elements and does not touch the input', () => {
    const input = [1, 2, 3, 4, 5, 6]
    const out = shuffle(makeRng(2), input)
    expect(input).toEqual([1, 2, 3, 4, 5, 6])
    expect(out).toHaveLength(input.length)
    expect(new Set(out)).toEqual(new Set(input))
  })

  it('is deterministic per seed', () => {
    expect(shuffle(makeRng(8), [1, 2, 3, 4, 5])).toEqual(shuffle(makeRng(8), [1, 2, 3, 4, 5]))
  })
})
