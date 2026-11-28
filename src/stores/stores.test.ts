import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it } from 'vitest'
import { nextTick } from 'vue'
import type { Session } from '@/domain/types'
import { useCardsStore } from './cards'
import { useHistoryStore } from './history'
import { DEFAULT_SETTINGS, useSettingsStore } from './settings'
import { CORRUPT_PREFIX, STORAGE_KEYS } from './storage'

const NOW = new Date('2026-11-27T10:00:00.000Z')

function session(id: string, grades: ('right' | 'close' | 'wrong')[], finished = true): Session {
  return {
    id,
    startedAt: NOW.toISOString(),
    mode: 'mixed',
    level: 1,
    focus: null,
    seed: 1,
    plan: [],
    attempts: grades.map((grade, i) => ({
      problemId: `${id}-${i}`,
      techniqueId: 'add.place-value',
      family: 'add',
      level: 1,
      prompt: '1 + 1',
      correctText: '2',
      givenText: null,
      timeMs: 1000,
      autoGrade: null,
      grade,
      error: null,
      relError: null,
    })),
    finishedAt: finished ? NOW.toISOString() : null,
  }
}

const stored = (key: string): unknown => JSON.parse(localStorage.getItem(key) ?? 'null')
const corruptKeys = () => Object.keys(localStorage).filter((key) => key.startsWith(CORRUPT_PREFIX))

/** A fresh Pinia: what a page reload does to the stores. */
const reload = () => setActivePinia(createPinia())

beforeEach(() => {
  localStorage.clear()
  reload()
})

describe('settings store', () => {
  it('starts with the defaults and writes them out', () => {
    const store = useSettingsStore()
    expect(store.settings).toEqual(DEFAULT_SETTINGS)
    expect(DEFAULT_SETTINGS).toEqual({
      questionCount: 10,
      level: 1,
      mode: 'mixed',
      focus: null,
      showTechnique: false,
    })
    expect(stored(STORAGE_KEYS.settings)).toEqual(DEFAULT_SETTINGS)
  })

  it('round trip: a change is saved and read back after a reload', async () => {
    const store = useSettingsStore()
    store.settings.level = 3
    store.settings.mode = 'focus'
    store.settings.focus = 'mul'
    await nextTick()
    expect(stored(STORAGE_KEYS.settings)).toMatchObject({ level: 3, mode: 'focus', focus: 'mul' })
    reload()
    expect(useSettingsStore().settings).toMatchObject({ level: 3, mode: 'focus', focus: 'mul' })
  })

  it('keeps a value saved under the old showHints name', () => {
    localStorage.setItem(
      STORAGE_KEYS.settings,
      JSON.stringify({ questionCount: 5, level: 3, mode: 'mixed', focus: null, showHints: true }),
    )
    expect(useSettingsStore().settings).toEqual({
      questionCount: 5,
      level: 3,
      mode: 'mixed',
      focus: null,
      showTechnique: true,
    })
    expect(corruptKeys()).toHaveLength(0)
  })

  it('reset restores the defaults', async () => {
    const store = useSettingsStore()
    store.settings.questionCount = 20
    store.reset()
    await nextTick()
    expect(store.settings).toEqual(DEFAULT_SETTINGS)
    expect(stored(STORAGE_KEYS.settings)).toEqual(DEFAULT_SETTINGS)
  })
})

describe('history store', () => {
  it('adds, updates, removes and clears, and saves each change', async () => {
    const store = useHistoryStore()
    store.add(session('a', ['right']))
    store.add(session('b', ['wrong'], false))
    await nextTick()
    expect(store.sessions.map((s) => s.id)).toEqual(['a', 'b'])
    expect(stored(STORAGE_KEYS.sessions)).toHaveLength(2)

    expect(store.update(session('b', ['wrong', 'right']))).toBe(true)
    expect(store.update(session('nope', []))).toBe(false)
    expect(store.sessions[1]?.attempts).toHaveLength(2)

    store.remove('a')
    expect(store.sessions.map((s) => s.id)).toEqual(['b'])
    store.clear()
    await nextTick()
    expect(stored(STORAGE_KEYS.sessions)).toEqual([])
  })

  it('round trip: sessions come back after a reload', async () => {
    useHistoryStore().add(session('a', ['right', 'close']))
    await nextTick()
    reload()
    expect(useHistoryStore().sessions).toEqual([session('a', ['right', 'close'])])
  })

  it('finished and bestScore only count finished sessions', () => {
    const store = useHistoryStore()
    expect(store.bestScore).toBeNull()
    store.add(session('open', ['right', 'right'], false))
    expect(store.finished).toHaveLength(0)
    expect(store.bestScore).toBeNull()
    store.add(session('half', ['right', 'wrong']))
    store.add(session('good', ['right', 'close', 'right', 'right']))
    expect(store.finished.map((s) => s.id)).toEqual(['half', 'good'])
    expect(store.bestScore).toBe(87.5)
  })
})

describe('cards store', () => {
  it('applyGrade creates and updates a card, dueCount counts the due ones', async () => {
    const store = useCardsStore()
    expect(store.dueCount(NOW)).toBe(0)
    store.applyGrade('add.transfer', 'right', NOW)
    expect(store.cards['add.transfer']?.reps).toBe(1)
    expect(store.dueCount(NOW)).toBe(0) // due in 10 minutes
    expect(store.dueCount(new Date('2026-11-27T10:30:00.000Z'))).toBe(1)
    store.applyGrade('add.transfer', 'wrong', new Date('2026-11-27T10:30:00.000Z'))
    expect(store.cards['add.transfer']?.reps).toBe(2)
    await nextTick()
    expect(Object.keys(stored(STORAGE_KEYS.cards) as object)).toEqual(['add.transfer'])
  })

  it('round trip and reset', async () => {
    useCardsStore().applyGrade('mul.midpoint', 'close', NOW)
    await nextTick()
    const saved: unknown = JSON.parse(JSON.stringify(useCardsStore().cards))
    reload()
    const store = useCardsStore()
    expect(store.cards).toEqual(saved)
    store.reset()
    await nextTick()
    expect(stored(STORAGE_KEYS.cards)).toEqual({})
  })
})

describe('corrupt storage', () => {
  it.each([
    ['not JSON', '{oops'],
    ['wrong shape', '{"questionCount":7}'],
  ])('settings: %s is backed up and reset', (_label, raw) => {
    localStorage.setItem(STORAGE_KEYS.settings, raw)
    expect(useSettingsStore().settings).toEqual(DEFAULT_SETTINGS)
    expect(stored(STORAGE_KEYS.settings)).toEqual(DEFAULT_SETTINGS)
    const [key] = corruptKeys()
    expect(corruptKeys()).toHaveLength(1)
    expect(localStorage.getItem(key ?? '')).toBe(raw)
  })

  it('sessions: an invalid session list is backed up and reset to empty', () => {
    const raw = JSON.stringify([{ id: 'x' }])
    localStorage.setItem(STORAGE_KEYS.sessions, raw)
    expect(useHistoryStore().sessions).toEqual([])
    expect(stored(STORAGE_KEYS.sessions)).toEqual([])
    expect(localStorage.getItem(corruptKeys()[0] ?? '')).toBe(raw)
  })

  it('cards: an unknown technique or bad date is backed up and reset', () => {
    const raw = JSON.stringify({ 'nope.nope': {} })
    localStorage.setItem(STORAGE_KEYS.cards, raw)
    expect(useCardsStore().cards).toEqual({})
    expect(localStorage.getItem(corruptKeys()[0] ?? '')).toBe(raw)
  })

  it('valid data leaves no backup', () => {
    useSettingsStore()
    expect(corruptKeys()).toHaveLength(0)
  })
})
