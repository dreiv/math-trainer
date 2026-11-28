import { beforeEach, describe, expect, it, vi } from 'vitest'
import { DIAGNOSTIC } from './diagnostic'
import * as generators from './generators'
import { makeRng } from './rng'
import {
  buildPlan,
  buildProblems,
  makeSession,
  SEED_RANGE,
  SEED_STEP,
  settingsFromSession,
} from './sessionPlan'
import { review } from './scheduler'
import { TECHNIQUES, type TechniqueId } from './techniques'
import type { Cards, Settings } from './types'

vi.mock('./generators', async (importOriginal) => {
  const actual = await importOriginal<typeof import('./generators')>()
  return { ...actual, generate: vi.fn(actual.generate) }
})

const NOW = new Date('2026-11-27T10:00:00.000Z')
const SETTINGS: Settings = {
  questionCount: 10,
  level: 3,
  mode: 'mixed',
  focus: null,
  showTechnique: false,
}
const build = (settings: Partial<Settings> = {}, cards: Cards = {}, seed = 4242) =>
  buildPlan({ settings: { ...SETTINGS, ...settings }, cards, seed, now: NOW })

beforeEach(() => {
  vi.mocked(generators.generate).mockClear()
})

describe('buildPlan', () => {
  it('plans one problem per question, each with an id and a seed', () => {
    const { plan, problems } = build()
    expect(plan).toHaveLength(10)
    expect(problems).toHaveLength(10)
    plan.forEach((entry, i) => {
      expect(entry.seed).toBe((4242 + i * SEED_STEP) % SEED_RANGE)
      expect(problems[i]?.id).toBe(`${entry.seed}-${i}`)
      expect(problems[i]?.techniqueId).toBe(entry.techniqueId)
      expect(problems[i]?.level).toBe(3)
    })
  })

  it('is deterministic for the same seed and cards', () => {
    expect(build()).toEqual(build())
    expect(build({}, {}, 1).plan).not.toEqual(build({}, {}, 2).plan)
  })

  it('does not repeat a technique until every candidate was used', () => {
    const candidates = TECHNIQUES.filter((t) => t.minLevel <= 3).length
    const { plan } = build({ questionCount: 20 })
    expect(candidates).toBeGreaterThanOrEqual(20)
    expect(new Set(plan.slice(0, 20).map((e) => e.techniqueId)).size).toBe(20)
  })

  it('starts the cycle again once all candidates have been used', () => {
    const { plan } = build({ questionCount: 20, level: 1 })
    const candidates = TECHNIQUES.filter((t) => t.minLevel <= 1).length
    expect(candidates).toBeLessThan(20)
    const first = plan.slice(0, candidates).map((e) => e.techniqueId)
    expect(new Set(first).size).toBe(candidates)
    expect(plan.every((e) => TECHNIQUES.find((t) => t.id === e.techniqueId)?.minLevel === 1)).toBe(
      true,
    )
  })

  it('puts the most overdue technique first', () => {
    const overdue: TechniqueId = 'mul.midpoint'
    const cards: Cards = { [overdue]: review(undefined, 'wrong', new Date('2026-11-01T10:00:00Z')) }
    expect(build({}, cards).plan[0]?.techniqueId).toBe(overdue)
  })

  it('focuses on one technique, repeating it with different problems', () => {
    const { plan, problems } = build({ mode: 'focus', focus: 'mul.midpoint', questionCount: 5 })
    expect(plan.every((e) => e.techniqueId === 'mul.midpoint')).toBe(true)
    expect(new Set(problems.map((p) => p.expr)).size).toBeGreaterThan(1)
  })

  it('focuses on a family', () => {
    const { plan } = build({ mode: 'focus', focus: 'root', questionCount: 5 })
    expect(plan.every((e) => e.techniqueId.startsWith('root.'))).toBe(true)
  })

  it('serves a focus technique above the chosen level', () => {
    const { problems } = build({
      mode: 'focus',
      focus: 'root.cube-estimate',
      level: 1,
      questionCount: 5,
    })
    expect(problems).toHaveLength(5)
    expect(problems.every((p) => p.techniqueId === 'root.cube-estimate')).toBe(true)
  })

  it('uses the fixed diagnostic set with seed 0', () => {
    const { plan, problems } = build({ mode: 'diagnostic' })
    expect(problems).toEqual(DIAGNOSTIC)
    expect(plan).toHaveLength(13)
    expect(plan.every((e) => e.seed === 0)).toBe(true)
    expect(plan.map((e) => e.techniqueId)).toEqual(DIAGNOSTIC.map((p) => p.techniqueId))
  })

  it('retries a repeated expression with the next seed and stores the seed that worked', () => {
    const real = vi.mocked(generators.generate).getMockImplementation()
    if (!real) throw new Error('generate is not mocked')
    const secondSeed = 100 + SEED_STEP
    vi.mocked(generators.generate).mockImplementation((id, level, rng, problemId) => {
      const problem = real(id, level, rng, problemId)
      if (problemId !== `${secondSeed}-1`) return problem
      const first = real(id, level, makeRng(100), 'first')
      return { ...problem, expr: first.expr }
    })
    const { plan } = build({ mode: 'focus', focus: 'mul.midpoint', questionCount: 5 }, {}, 100)
    expect(plan[0]?.seed).toBe(100)
    expect(plan[1]?.seed).toBe(secondSeed + 1)
  })
})

describe('buildProblems', () => {
  it('regenerates exactly the planned problems', () => {
    const built = build({ questionCount: 10 })
    const session = makeSession({
      id: 's',
      settings: { ...SETTINGS },
      plan: built.plan,
      seed: 4242,
      now: NOW,
    })
    expect(buildProblems(session)).toEqual(built.problems)
  })

  it('returns the diagnostic set for a diagnostic session', () => {
    const built = build({ mode: 'diagnostic' })
    const session = makeSession({
      id: 's',
      settings: { ...SETTINGS, mode: 'diagnostic' },
      plan: built.plan,
      seed: 1,
      now: NOW,
    })
    expect(session.level).toBe(1)
    expect(buildProblems(session)).toHaveLength(13)
  })
})

describe('settingsFromSession', () => {
  it('keeps mode, level, focus and count; the rest comes from the base settings', () => {
    const built = build({ mode: 'focus', focus: 'div', level: 2, questionCount: 5 })
    const session = makeSession({
      id: 's',
      settings: { ...SETTINGS, mode: 'focus', focus: 'div', level: 2, questionCount: 5 },
      plan: built.plan,
      seed: 7,
      now: NOW,
    })
    const base: Settings = { ...SETTINGS, showTechnique: true }
    expect(settingsFromSession(session, base)).toEqual({
      questionCount: 5,
      level: 2,
      mode: 'focus',
      focus: 'div',
      showTechnique: true,
    })
  })

  it('falls back to the base question count for a diagnostic session', () => {
    const built = build({ mode: 'diagnostic' })
    const session = makeSession({
      id: 's',
      settings: { ...SETTINGS, mode: 'diagnostic' },
      plan: built.plan,
      seed: 1,
      now: NOW,
    })
    expect(settingsFromSession(session, SETTINGS).questionCount).toBe(10)
    expect(settingsFromSession(session, SETTINGS).mode).toBe('diagnostic')
  })
})
