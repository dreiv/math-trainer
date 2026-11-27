import * as v from 'valibot'
import { describe, expect, it } from 'vitest'
import { AttemptSchema, ExportFileSchema, SessionSchema, SettingsSchema } from './schemas'
import type { Attempt, Session, Settings } from './types'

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
  showHints: false,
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

  it('rejects invalid settings', () => {
    const bad = [
      { ...settingsJson, questionCount: 7 },
      { ...settingsJson, level: 0 },
      { ...settingsJson, level: 6 },
      { ...settingsJson, mode: 'sprint' },
      { ...settingsJson, showHints: 'yes' },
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
