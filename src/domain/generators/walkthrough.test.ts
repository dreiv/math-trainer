import { evaluate } from 'mathjs'
import { describe, expect, it } from 'vitest'
import { DIAGNOSTIC } from '../diagnostic'
import type { Flow } from '../flow'
import { formatAnswer } from '../format'
import { makeRng } from '../rng'
import { TECHNIQUES, type Level } from '../techniques'
import type { Answer } from '../types'
import { GENERATORS } from './index'

const SEEDS = 60

/** Display text to a mathjs expression. Only tests import mathjs. */
export function toMath(line: string): string {
  return line
    .replace(/^[=≈]\s*/, '')
    .replaceAll('−', '-')
    .replaceAll('×', '*')
    .replaceAll('÷', '/')
    .replaceAll('²', '^2')
    .replaceAll('³', '^3')
    .replace(/(\d)([√∛])/g, '$1*$2')
    .replace(/√\(/g, 'sqrt(')
    .replace(/∛\(/g, 'cbrt(')
    .replace(/√(\d+)/g, 'sqrt($1)')
    .replace(/∛(\d+)/g, 'cbrt($1)')
}

function tolerance(answer: Answer): number {
  return answer.kind === 'number' && answer.mode === 'estimate'
    ? 0.5 * 10 ** -answer.precision
    : 1e-9
}

function target(answer: Answer): number {
  return answer.kind === 'radical' ? answer.coeff * Math.sqrt(answer.radicand) : answer.value
}

function expectFlowShape(flow: Flow, answer: Answer, fits: boolean): void {
  const ids = flow.nodes.map((n) => n.id)
  expect(new Set(ids).size).toBe(ids.length)
  expect(flow.nodes[0]?.tone).toBe('start')
  expect(flow.nodes.filter((n) => n.tone === 'answer')).toHaveLength(1)
  expect(flow.nodes.filter((n) => n.tone === 'skip')).toHaveLength(fits ? 0 : 1)
  for (const node of flow.nodes) expect(node.text.trim()).not.toBe('')
  for (const edge of flow.edges) {
    expect(ids).toContain(edge.from)
    expect(ids).toContain(edge.to)
  }
  // Everything is reachable from the start.
  const seen = new Set([ids[0] ?? ''])
  for (let again = true; again;) {
    again = false
    for (const e of flow.edges) {
      if (seen.has(e.from) && !seen.has(e.to)) again = !!seen.add(e.to)
    }
  }
  expect(seen.size).toBe(ids.length)
  const last = flow.nodes.find((n) => n.tone === 'answer')
  expect(last?.text.endsWith(formatAnswer(answer))).toBe(true)
}

function expectWorked(worked: string[], answer: Answer): void {
  expect(worked.length).toBeGreaterThanOrEqual(2)
  expect(worked.length).toBeLessThanOrEqual(6)
  worked.slice(1).forEach((line) => expect(line).toMatch(/^[=≈] \S/))
  const exact = !(answer.kind === 'number' && answer.mode === 'estimate')
  // Exact answers: every line is the same value. Estimates: only the last line is checked.
  const lines = exact ? worked : worked.slice(-1)
  for (const line of lines) {
    if (/[A-Za-z%]/.test(toMath(line))) continue // a line in words, such as "35% of 240"
    expect(Math.abs(Number(evaluate(toMath(line))) - target(answer)), line).toBeLessThanOrEqual(
      tolerance(answer) + 1e-9,
    )
  }
}

describe.each(TECHNIQUES)('walkthrough $id', ({ id, minLevel }) => {
  const levels = ([1, 2, 3, 4, 5] as const).filter((l) => l >= minLevel)

  it.each(levels)('level %i: worked chain and flow match the answer', (level: Level) => {
    for (let seed = 0; seed < SEEDS; seed++) {
      for (const decoy of [false, true]) {
        const p = GENERATORS[id]({ rng: makeRng(seed), level, decoy })
        expectFlowShape(p.walkthrough.flow, p.answer, p.shortcutFits)
        expectWorked(p.walkthrough.worked, p.answer)
      }
    }
  })
})

describe('diagnostic walkthroughs', () => {
  it.each(DIAGNOSTIC.map((p) => [p.prompt, p] as const))('%s', (_, p) => {
    expectFlowShape(p.walkthrough.flow, p.answer, true)
    expectWorked(p.walkthrough.worked, p.answer)
  })
})
