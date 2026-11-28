import { evaluate } from 'mathjs'
import { describe, expect, it } from 'vitest'
import { DIAGNOSTIC } from '../diagnostic'
import { makeRng } from '../rng'
import { TECHNIQUES, type Level } from '../techniques'
import type { Answer } from '../types'
import { GENERATORS } from './index'

const SEEDS = 100
const IDS = TECHNIQUES.map((t) => t.id)

/** The only place `mathjs` is imported. Compares the real expression with the stored answer. */
function expectMatches(expr: string, answer: Answer): void {
  const value = Number(evaluate(expr))
  if (answer.kind === 'radical') {
    expect(Math.abs(value - answer.coeff * Math.sqrt(answer.radicand))).toBeLessThanOrEqual(1e-9)
  } else if (answer.mode === 'estimate') {
    expect(Math.abs(value - answer.value)).toBeLessThanOrEqual(0.5 * 10 ** -answer.precision + 1e-9)
  } else {
    expect(Math.abs(value - answer.value)).toBeLessThanOrEqual(1e-9)
  }
}

describe('registry', () => {
  it('has a generator for every technique and nothing else', () => {
    expect(new Set(Object.keys(GENERATORS))).toEqual(new Set(IDS))
    expect(Object.keys(GENERATORS)).toHaveLength(IDS.length)
  })
})

describe.each(TECHNIQUES)('verify $id', ({ id, minLevel }) => {
  const levels = ([1, 2, 3, 4, 5] as const).filter((l) => l >= minLevel)

  it.each(levels)('level %i: expr, answer and text agree (decoy and not)', (level: Level) => {
    for (let seed = 0; seed < SEEDS; seed++) {
      for (const decoy of [false, true]) {
        const p = GENERATORS[id]({ rng: makeRng(seed), level, decoy })
        expectMatches(p.expr, p.answer)
        expect(p.prompt.trim()).not.toBe('')
        expect(p.expr.trim()).not.toBe('')
        expect(p.expr).toMatch(/^[\x20-\x7e]+$/) // ASCII only
        expect(p.explanation.length).toBeGreaterThan(0)
        for (const step of p.explanation) expect(step.trim()).not.toBe('')
      }
    }
  })
})

/** The diagnostic problems, written out independently of `diagnostic.ts`. */
const BASELINE: [string, string, Answer, string][] = [
  ['48 + 37', '48+37', num(85), 'add.transfer'],
  ['598 + 267', '598+267', num(865), 'add.round-compensate'],
  ['1003 − 786', '1003-786', num(217), 'sub.gap-count'],
  ['724 − 398', '724-398', num(326), 'sub.round-compensate'],
  ['47 × 6', '47*6', num(282), 'mul.partial-products'],
  ['48 × 52', '48*52', num(2496), 'mul.midpoint'],
  ['97 × 94', '97*94', num(9118), 'mul.near-base'],
  ['936 ÷ 24', '936/24', num(39), 'div.missing-factor'],
  ['735 ÷ 25', '735/25', num(29.4, 1), 'div.scale-ratio'],
  ['7.2 ÷ 0.24', '7.2/0.24', num(30), 'div.decimal-scale'],
  ['Simplify √72', 'sqrt(72)', { kind: 'radical', coeff: 6, radicand: 2 }, 'root.simplify'],
  ['Estimate √50 (2 decimals)', 'sqrt(50)', num(7.07, 2, 'estimate'), 'root.near-square'],
  ['Estimate ∛130 (2 decimals)', 'cbrt(130)', num(5.07, 2, 'estimate'), 'root.cube-estimate'],
]

function num(value: number, precision = 0, mode: 'exact' | 'estimate' = 'exact'): Answer {
  return { kind: 'number', value, precision, mode }
}

describe('diagnostic', () => {
  it('matches the fixed baseline row by row', () => {
    expect(DIAGNOSTIC).toHaveLength(BASELINE.length)
    BASELINE.forEach(([prompt, expr, answer, techniqueId], i) => {
      const p = DIAGNOSTIC[i]
      expect(p).toMatchObject({ id: `diag-${i + 1}`, prompt, expr, answer, techniqueId, level: 1 })
      expect(p?.shortcutFits).toBe(true)
      expect(p?.family).toBe(techniqueId.split('.')[0])
    })
  })

  it('has correct answers and non-empty steps', () => {
    for (const p of DIAGNOSTIC) {
      expectMatches(p.expr, p.answer)
      expect(p.explanation.length).toBeGreaterThanOrEqual(2)
      expect(p.explanation.length).toBeLessThanOrEqual(4)
      for (const step of p.explanation) expect(step.trim()).not.toBe('')
    }
  })
})
