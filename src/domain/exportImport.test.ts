import { describe, expect, it } from 'vitest'
import { buildExport, mergeSessions, parseImport } from './exportImport'
import type { Cards, Session } from './types'

const session = (id: string, finishedAt: string | null = '2026-01-01T00:00:00.000Z'): Session => ({
  id,
  startedAt: '2026-01-01T00:00:00.000Z',
  mode: 'mixed',
  level: 2,
  focus: null,
  seed: 5,
  plan: [{ techniqueId: 'add.transfer', seed: 9 }],
  attempts: [
    {
      problemId: '5-0',
      techniqueId: 'add.transfer',
      family: 'add',
      level: 2,
      prompt: '48 + 37',
      correctText: '85',
      givenText: '85',
      timeMs: 1500,
      autoGrade: 'right',
      grade: 'right',
      error: 0,
      relError: 0,
    },
  ],
  finishedAt,
})

const cards: Cards = {
  'add.transfer': {
    due: '2026-02-01T00:00:00.000Z',
    stability: 1.5,
    difficulty: 5,
    scheduled_days: 2,
    learning_steps: 0,
    reps: 1,
    lapses: 0,
    state: 2,
    last_review: '2026-01-30T00:00:00.000Z',
  },
}

describe('buildExport / parseImport', () => {
  it('round-trips sessions and cards through JSON text', () => {
    const file = buildExport(
      [session('a'), session('b', null)],
      cards,
      new Date('2026-03-01T12:00:00Z'),
    )
    expect(file).toMatchObject({
      app: 'math-trainer',
      version: 1,
      exportedAt: '2026-03-01T12:00:00.000Z',
    })
    const result = parseImport(JSON.stringify(file))
    expect(result).toEqual({ ok: true, file })
  })

  it('reports text that is not JSON', () => {
    expect(parseImport('{nope')).toMatchObject({ ok: false, reason: 'not-json' })
  })

  it('reports JSON from another app', () => {
    expect(parseImport('{"hello":1}')).toMatchObject({ ok: false, reason: 'not-math-trainer' })
    expect(parseImport('[]')).toMatchObject({ ok: false, reason: 'not-math-trainer' })
    expect(parseImport('null')).toMatchObject({ ok: false, reason: 'not-math-trainer' })
  })

  it('reports a Math Trainer file with bad content, without throwing', () => {
    const file = buildExport([session('a')], cards)
    const broken = { ...file, sessions: [{ ...file.sessions[0], level: 9 }] }
    expect(parseImport(JSON.stringify(broken))).toMatchObject({ ok: false, reason: 'invalid' })
    expect(parseImport(JSON.stringify({ ...file, version: 2 }))).toMatchObject({
      ok: false,
      reason: 'invalid',
    })
  })
})

describe('mergeSessions', () => {
  it('adds only unknown ids and keeps the existing session when ids clash', () => {
    const mine: Session = { ...session('a'), level: 3 }
    const merged = mergeSessions([mine], [session('a'), session('b'), session('b')])
    expect(merged.added).toBe(1)
    expect(merged.sessions.map((s) => s.id)).toEqual(['a', 'b'])
    expect(merged.sessions[0]?.level).toBe(3)
  })

  it('adds nothing for an empty import', () => {
    expect(mergeSessions([session('a')], [])).toEqual({ sessions: [session('a')], added: 0 })
  })
})
