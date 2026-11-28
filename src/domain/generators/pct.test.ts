import { describe, expect, it } from 'vitest'
import type { TechniqueId } from '../techniques'
import { expectShape, LEVELS, make, SEEDS } from './test-utils'

/** Independent reference: parse the expr and compute with plain arithmetic. */
function reference(expr: string): { amount: number; percent: number; value: number } {
  const change = /^(\d+)\*\(100([+-])([\d.]+)\)\/100$/.exec(expr)
  if (change) {
    const [, a = '', sign = '', pp = ''] = change
    const [amount, percent] = [Number(a), Number(pp)]
    return { amount, percent, value: (amount * (100 + (sign === '+' ? 1 : -1) * percent)) / 100 }
  }
  const of = /^(\d+)\*([\d.]+)\/100$/.exec(expr)
  if (!of) throw new Error(`unexpected expr ${expr}`)
  const [amount, percent] = [Number(of[1]), Number(of[2])]
  return { amount, percent, value: (amount * percent) / 100 }
}

describe.each(['pct.of', 'pct.change'] as const)('%s', (id: TechniqueId) => {
  it.each(LEVELS)('level %i: value, prompt, steps and precision are right', (level) => {
    for (let seed = 0; seed < SEEDS; seed++) {
      const { expr } = make(id, level, seed, false)
      const { amount, percent, value } = reference(expr)
      const p = expectShape(id, level, seed, false, false, [String(amount), `${percent}%`])
      expect(p.answer.kind).toBe('number')
      if (p.answer.kind !== 'number') continue
      expect(p.answer.value).toBeCloseTo(value, 9)
      expect(p.answer.mode).toBe('exact')
      // At most 2 decimals, and the precision is the number of decimals actually needed.
      expect(p.answer.precision).toBeLessThanOrEqual(2)
      const shifted = p.answer.value * 10 ** p.answer.precision
      expect(Math.abs(shifted - Math.round(shifted))).toBeLessThan(1e-9)
      if (p.answer.precision > 0) expect(Math.round(shifted) % 10).not.toBe(0)
    }
  })
})

describe('pct.of', () => {
  it('uses the percentages of each level', () => {
    const allowed = { 1: [10, 20, 25, 50], 2: [5, 15, 30, 40, 75], 3: [12.5, 35, 45] }
    for (const level of [1, 2, 3] as const) {
      for (let seed = 0; seed < SEEDS; seed++) {
        expect(allowed[level]).toContain(reference(make('pct.of', level, seed, false).expr).percent)
      }
    }
  })

  it('builds the answer from a tenth, a half or a quarter', () => {
    const steps = make('pct.of', 1, 1, false).explanation.join(' ')
    expect(steps).toMatch(/tenth|half|quarter/)
  })
})

describe('pct.change', () => {
  it('goes up and down', () => {
    const words = new Set<string>()
    for (let seed = 0; seed < 50; seed++) {
      const prompt = make('pct.change', 3, seed, false).prompt
      words.add(/increased|decreased/.exec(prompt)?.[0] ?? '')
    }
    expect(words).toEqual(new Set(['increased', 'decreased']))
  })

  it('ends with the change applied to the base', () => {
    const p = make('pct.change', 3, 4, false)
    const last = p.explanation.at(-1) ?? ''
    expect(last).toMatch(/[+−]/)
  })
})
