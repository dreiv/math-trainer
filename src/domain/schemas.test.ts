import * as v from 'valibot'
import { describe, expect, it } from 'vitest'
import {
  AttemptSchema,
  CardsSchema,
  ExportFileSchema,
  SessionSchema,
  SettingsSchema,
} from './schemas'
import type { Attempt, Cards, Session, Settings } from './types'

const attemptJson = {
  problemId: '42-0',
  techniqueId: 'mul.midpoint',
  family: 'mul',
  level: 3,
  prompt: '48 × 52',
  correctText: '2496',
  givenText: '2496',
  timeMs: 8200,
  autoGrade: 'right',
  grade: 'right',
  error: 0,
  relError: 0,
}

const sessionJson = {
  id: 'a1b2c3',
  startedAt: '2026-11-27T10:00:00.000Z',
  mode: 'mixed',
  level: 3,
  focus: null,
  seed: 42,
  plan: [{ techniqueId: 'mul.midpoint', seed: 42 }],
  attempts: [attemptJson],
  finishedAt: null,
}

const settingsJson = {
  questionCount: 10,
  level: 1,
  mode: 'mixed',
  focus: null,
  showTechnique: false,
}

describe('AttemptSchema', () => {
  it('accepts a valid attempt and its output matches the Attempt type', () => {
    const parsed: Attempt = v.parse(AttemptSchema, attemptJson)
    expect(parsed).toEqual(attemptJson)
  })

  it('accepts a skipped answer (nothing typed, no auto grade)', () => {
    const skipped = {
      ...attemptJson,
      givenText: null,
      autoGrade: null,
      error: null,
      relError: null,
    }
    expect(v.safeParse(AttemptSchema, skipped).success).toBe(true)
  })

  it('rejects invalid attempts', () => {
    const bad = [
      { ...attemptJson, techniqueId: 'mul.nope' },
      { ...attemptJson, grade: 'maybe' },
      { ...attemptJson, timeMs: -1 },
      { ...attemptJson, level: 6 },
      { ...attemptJson, level: 2.5 },
      { ...attemptJson, family: 'geometry' },
      { ...attemptJson, prompt: undefined },
    ]
    for (const sample of bad) expect(v.safeParse(AttemptSchema, sample).success).toBe(false)
  })
})

describe('SessionSchema', () => {
  it('accepts a valid session and its output matches the Session type', () => {
    const parsed: Session = v.parse(SessionSchema, sessionJson)
    expect(parsed).toEqual(sessionJson)
  })

  it('accepts a technique id or a family as focus', () => {
    const byTechnique = { ...sessionJson, mode: 'focus', focus: 'mul.midpoint' }
    const byFamily = { ...sessionJson, mode: 'focus', focus: 'mul' }
    expect(v.safeParse(SessionSchema, byTechnique).success).toBe(true)
    expect(v.safeParse(SessionSchema, byFamily).success).toBe(true)
  })

  it('rejects invalid sessions', () => {
    const bad = [
      { ...sessionJson, mode: 'bogus' },
      { ...sessionJson, focus: 'nope' },
      { ...sessionJson, plan: [{ techniqueId: 'mul.midpoint', seed: '42' }] },
      { ...sessionJson, attempts: [{ ...attemptJson, grade: 'maybe' }] },
      { ...sessionJson, finishedAt: 5 },
    ]
    for (const sample of bad) expect(v.safeParse(SessionSchema, sample).success).toBe(false)
  })
})

describe('SettingsSchema', () => {
  it('accepts the defaults and its output matches the Settings type', () => {
    const parsed: Settings = v.parse(SettingsSchema, settingsJson)
    expect(parsed).toEqual(settingsJson)
  })

  it('reads settings saved under the old showHints name', () => {
    const legacy = { questionCount: 10, level: 1, mode: 'mixed', focus: null }
    const parsed: Settings = v.parse(SettingsSchema, { ...legacy, showHints: true })
    expect(parsed).toEqual({ ...legacy, showTechnique: true })
    expect(v.safeParse(SettingsSchema, { ...legacy, showHints: 'yes' }).success).toBe(false)
  })

  it('prefers showTechnique when both names are present', () => {
    const both = { ...settingsJson, showTechnique: true, showHints: false }
    const parsed = v.parse(SettingsSchema, both)
    expect(parsed.showTechnique).toBe(true)
  })

  it('rejects invalid settings', () => {
    const bad = [
      { ...settingsJson, questionCount: 7 },
      { ...settingsJson, level: 0 },
      { ...settingsJson, level: 6 },
      { ...settingsJson, mode: 'sprint' },
      { ...settingsJson, showTechnique: 'yes' },
    ]
    for (const sample of bad) expect(v.safeParse(SettingsSchema, sample).success).toBe(false)
  })
})

describe('ExportFileSchema', () => {
  const exportJson = {
    app: 'math-trainer',
    version: 1,
    exportedAt: '2026-11-27T12:00:00.000Z',
    sessions: [sessionJson],
    cards: {},
  }

  it('accepts a valid export file', () => {
    expect(v.safeParse(ExportFileSchema, exportJson).success).toBe(true)
  })

  it('rejects another app, another version, or a broken session inside', () => {
    const bad = [
      { ...exportJson, app: 'other-app' },
      { ...exportJson, version: 2 },
      { ...exportJson, sessions: [{ ...sessionJson, mode: 'bogus' }] },
      { ...exportJson, cards: 'none' },
    ]
    for (const sample of bad) expect(v.safeParse(ExportFileSchema, sample).success).toBe(false)
  })
})

describe('CardsSchema', () => {
  const card = {
    due: '2026-11-27T10:10:00.000Z',
    stability: 2.3,
    difficulty: 6.4,
    scheduled_days: 0,
    learning_steps: 1,
    reps: 1,
    lapses: 0,
    state: 1,
    last_review: '2026-11-27T10:00:00.000Z',
  }

  it('accepts cards for some techniques and its output matches the Cards type', () => {
    const parsed: Cards = v.parse(CardsSchema, {
      'mul.midpoint': card,
      'add.transfer': { ...card, last_review: undefined },
    })
    expect(parsed['mul.midpoint']).toEqual(card)
    expect(parsed['root.newton']).toBeUndefined()
    expect(v.safeParse(CardsSchema, {}).success).toBe(true)
  })

  it('rejects an unknown technique, a bad date, a bad state or a missing field', () => {
    const { reps: _reps, ...missing } = card
    const bad = [
      { 'nope.nope': card },
      { 'mul.midpoint': { ...card, due: 'tomorrow' } },
      { 'mul.midpoint': { ...card, state: 4 } },
      { 'mul.midpoint': missing },
    ]
    for (const sample of bad) expect(v.safeParse(CardsSchema, sample).success).toBe(false)
  })

  it('is what an export file holds', () => {
    const file = {
      app: 'math-trainer',
      version: 1,
      exportedAt: card.due,
      sessions: [],
      cards: { 'mul.midpoint': card },
    }
    expect(v.safeParse(ExportFileSchema, file).success).toBe(true)
    expect(
      v.safeParse(ExportFileSchema, { ...file, cards: { 'mul.midpoint': { due: 1 } } }).success,
    ).toBe(false)
  })
})
