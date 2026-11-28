import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it } from 'vitest'
import { nextTick } from 'vue'
import { formatAnswer } from '@/domain/format'
import { sessionScore } from '@/domain/grading'
import type { Problem, Settings } from '@/domain/types'
import { useCardsStore } from './cards'
import { useHistoryStore } from './history'
import { DEFAULT_SETTINGS } from './settings'
import { useSessionStore } from './session'

const NOW = new Date('2026-11-27T10:00:00.000Z')
const SEED = 20261127
const settings = (patch: Partial<Settings> = {}): Settings => ({
  ...DEFAULT_SETTINGS,
  questionCount: 5,
  ...patch,
})
const start = (patch: Partial<Settings> = {}, seed = SEED) => {
  const store = useSessionStore()
  store.start(settings(patch), { seed, now: NOW })
  return store
}

/** What the user would type to be exactly right. */
const exact = (problem: Problem): string => formatAnswer(problem.answer)

/** A number a little off: still "close" for the whole-number, exact-mode technique used below. */
function nearMiss(problem: Problem): string {
  if (problem.answer.kind !== 'number') throw new Error('number answer expected')
  const { value } = problem.answer
  return String(value + Math.max(1, Math.round(value * 0.03)))
}

function answer(store: ReturnType<typeof useSessionStore>, text: string, grade = store.autoGrade) {
  store.stop(store.startedAtMs + 1500)
  store.given = text
  expect(store.respond()).toBe(true)
  expect(store.confirm(grade ?? 'wrong')).toBe(true)
  return store.next()
}

const reload = () => setActivePinia(createPinia())

beforeEach(() => {
  localStorage.clear()
  reload()
})

describe('session store: full flow', () => {
  it('runs start → stop → respond → confirm → next to the end', () => {
    const store = start()
    const history = useHistoryStore()
    expect(store.phase).toBe('asking')
    expect(store.problems).toHaveLength(5)
    expect(store.isOpen).toBe(true)

    for (let i = 0; i < 5; i++) {
      const problem = store.current
      if (!problem) throw new Error('no current problem')
      expect(store.index).toBe(i)
      store.stop(store.startedAtMs + 1500)
      expect(store.phase).toBe('stopped')
      expect(store.frozenMs).toBeCloseTo(1500, 6)
      store.given = exact(problem)
      expect(store.respond()).toBe(true)
      expect(store.phase).toBe('revealed')
      expect(store.autoGrade).toBe('right')
      expect(store.confirm('right')).toBe(true)
      const id = store.next()
      expect(id).toBe(i === 4 ? store.session?.id : null)
    }

    expect(store.phase).toBe('finished')
    expect(store.isOpen).toBe(false)
    const saved = history.sessions[0]
    expect(history.sessions).toHaveLength(1)
    expect(saved?.finishedAt).not.toBeNull()
    expect(saved?.attempts).toHaveLength(5)
    expect(saved?.attempts.every((a) => a.autoGrade === 'right')).toBe(true)
    expect(saved?.attempts.every((a) => Math.abs(a.timeMs - 1500) < 1e-6)).toBe(true)
    expect(sessionScore(saved?.attempts ?? []).percent).toBe(100)
  })

  it('grades a typed near miss as close', () => {
    const store = start({ mode: 'focus', focus: 'mul.partial-products' })
    const problem = store.current
    if (!problem) throw new Error('no current problem')
    store.stop(store.startedAtMs + 900)
    store.given = nearMiss(problem)
    store.respond()
    expect(store.autoGrade).toBe('close')
    store.confirm('close')
    const attempt = store.session?.attempts[0]
    expect(attempt?.grade).toBe('close')
    expect(attempt?.relError).toBeGreaterThan(0)
  })

  it('needs an explicit grade when nothing was typed', () => {
    const store = start()
    store.stop(store.startedAtMs + 700)
    store.given = '   '
    expect(store.respond()).toBe(true)
    expect(store.autoGrade).toBeNull()
    expect(store.confirm('close')).toBe(true)
    const attempt = store.session?.attempts[0]
    expect(attempt).toMatchObject({ givenText: null, autoGrade: null, grade: 'close', error: null })
  })

  it('keeps the user override and the auto grade', () => {
    const store = start()
    const problem = store.current
    if (!problem) throw new Error('no current problem')
    store.stop(store.startedAtMs + 700)
    store.given = exact(problem)
    store.respond()
    store.confirm('wrong')
    expect(store.session?.attempts[0]).toMatchObject({ autoGrade: 'right', grade: 'wrong' })
  })

  it('stays in `stopped` on invalid text and accepts a fixed answer', () => {
    const store = start({ mode: 'focus', focus: 'mul.partial-products' })
    store.stop(store.startedAtMs + 500)
    store.given = 'twelve'
    expect(store.respond()).toBe(false)
    expect(store.phase).toBe('stopped')
    expect(store.inputError).toBe('invalid')
    store.given = '12'
    expect(store.respond()).toBe(true)
    expect(store.inputError).toBeNull()
  })

  it('ignores actions in the wrong phase', () => {
    const store = start()
    expect(store.respond()).toBe(false)
    expect(store.confirm('right')).toBe(false)
    expect(store.next()).toBeNull()
    store.stop(store.startedAtMs + 100)
    store.stop(store.startedAtMs + 9999)
    expect(store.frozenMs).toBeCloseTo(100, 6)
    store.respond()
    expect(store.confirm('right')).toBe(true)
    expect(store.confirm('wrong')).toBe(false)
    expect(store.session?.attempts).toHaveLength(1)
  })

  it('updates the card of the technique at every confirm, not only at the end', () => {
    const store = start()
    const cards = useCardsStore()
    const first = store.current
    if (!first) throw new Error('no current problem')
    expect(cards.cards[first.techniqueId]).toBeUndefined()
    answer(store, exact(first))
    expect(cards.cards[first.techniqueId]?.reps).toBe(1)
    expect(Object.keys(cards.cards)).toHaveLength(1)
    const second = store.current
    if (!second) throw new Error('no current problem')
    answer(store, exact(second))
    expect(Object.keys(cards.cards)).toHaveLength(2)
  })

  it('diagnostic mode yields the 13 fixed problems', () => {
    const store = start({ mode: 'diagnostic' })
    expect(store.problems).toHaveLength(13)
    expect(store.session?.plan).toHaveLength(13)
    expect(store.session?.mode).toBe('diagnostic')
    expect(store.total).toBe(13)
    expect(store.problems[0]?.id).toBe('diag-1')
  })
})

describe('session store: quit, resume and replacing a session', () => {
  it('quit ends early and keeps the answered problems', () => {
    const store = start()
    for (let i = 0; i < 2; i++) {
      const problem = store.current
      if (!problem) throw new Error('no current problem')
      answer(store, exact(problem))
    }
    const id = store.quit()
    expect(id).toBe(store.session?.id)
    expect(store.phase).toBe('finished')
    const saved = useHistoryStore().sessions[0]
    expect(saved?.attempts).toHaveLength(2)
    expect(saved?.finishedAt).not.toBeNull()
  })

  it('quit before any answer discards the session', () => {
    const store = start()
    expect(store.quit()).toBeNull()
    expect(store.session).toBeNull()
    expect(store.isOpen).toBe(false)
    expect(useHistoryStore().sessions).toHaveLength(0)
  })

  it('does not count a revealed but unconfirmed problem', () => {
    const store = start()
    store.stop(store.startedAtMs + 100)
    store.respond()
    expect(store.quit()).toBeNull()
  })

  it('resume after a reload rebuilds the same problems at the first unanswered one', async () => {
    const store = start()
    const prompts = store.problems.map((p) => p.prompt)
    for (let i = 0; i < 2; i++) {
      const problem = store.current
      if (!problem) throw new Error('no current problem')
      answer(store, exact(problem))
    }
    await nextTick()

    reload()
    const fresh = useSessionStore()
    expect(fresh.isOpen).toBe(false)
    expect(fresh.openSession?.attempts).toHaveLength(2)
    expect(fresh.resume()).toBe(true)
    expect(fresh.problems.map((p) => p.prompt)).toEqual(prompts)
    expect(fresh.index).toBe(2)
    expect(fresh.phase).toBe('asking')
    expect(fresh.isOpen).toBe(true)
  })

  it('resume restarts the current problem of the running session', () => {
    const store = start()
    store.stop(store.startedAtMs + 400)
    store.given = '5'
    expect(store.resume()).toBe(true)
    expect(store.phase).toBe('asking')
    expect(store.given).toBe('')
    expect(store.frozenMs).toBe(0)
    expect(store.index).toBe(0)
  })

  it('resume returns false when nothing is open', () => {
    expect(useSessionStore().resume()).toBe(false)
  })

  it('starting a new session ends the open one: kept when answered, dropped when empty', () => {
    const store = start()
    const history = useHistoryStore()
    const problem = store.current
    if (!problem) throw new Error('no current problem')
    answer(store, exact(problem))
    const firstId = store.session?.id
    start({}, SEED + 1)
    expect(history.sessions.map((s) => s.id)).toEqual([firstId])
    expect(history.sessions[0]?.finishedAt).not.toBeNull()

    start({}, SEED + 2)
    expect(history.sessions.map((s) => s.id)).toEqual([firstId])
  })
})
