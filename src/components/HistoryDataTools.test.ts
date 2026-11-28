import { flushPromises, mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { buildExport } from '@/domain/exportImport'
import { review } from '@/domain/scheduler'
import type { Cards, Session } from '@/domain/types'
import { useCardsStore } from '@/stores/cards'
import { useHistoryStore } from '@/stores/history'
import HistoryDataTools from './HistoryDataTools.vue'

const NOW = new Date('2026-01-05T10:00:00.000Z')

function session(id: string): Session {
  return {
    id,
    startedAt: NOW.toISOString(),
    mode: 'mixed',
    level: 2,
    focus: null,
    seed: 1,
    plan: [],
    attempts: [],
    finishedAt: NOW.toISOString(),
  }
}

const CARDS: Cards = { 'add.transfer': review(undefined, 'right', NOW) }

function exportText(sessions: Session[], cards: Cards = {}): string {
  return JSON.stringify(buildExport(sessions, cards, NOW))
}

function setup() {
  const pinia = createPinia()
  setActivePinia(pinia)
  const wrapper = mount(HistoryDataTools, { global: { plugins: [pinia] }, attachTo: document.body })
  return { wrapper, history: useHistoryStore(), cards: useCardsStore() }
}

type Wrapper = ReturnType<typeof setup>['wrapper']

async function importFile(wrapper: Wrapper, file: File) {
  const input = wrapper.get('[data-testid="import-input"]')
  Object.defineProperty(input.element, 'files', { value: [file], configurable: true })
  await input.trigger('change')
  await flushPromises()
}

const jsonFile = (text: string) => new File([text], 'export.json', { type: 'application/json' })
const message = (wrapper: Wrapper) => wrapper.get('[data-testid="data-message"]').text()

async function clickInDialog(label: string) {
  const target = [...document.body.querySelectorAll('button')].find(
    (b) => b.textContent?.trim() === label,
  )
  target?.click()
  await flushPromises()
}

beforeEach(() => {
  localStorage.clear()
  document.body.innerHTML = ''
})

describe('HistoryDataTools import', () => {
  it('adds the sessions of a valid file', async () => {
    const { wrapper, history } = setup()
    await importFile(wrapper, jsonFile(exportText([session('a'), session('b')])))
    expect(history.sessions.map((s) => s.id)).toEqual(['a', 'b'])
    expect(message(wrapper)).toBe('Imported: 2 new sessions added.')
  })

  it('skips sessions that are already in the history', async () => {
    const { wrapper, history } = setup()
    history.add(session('a'))
    await importFile(wrapper, jsonFile(exportText([session('a')])))
    expect(history.sessions).toHaveLength(1)
    expect(message(wrapper)).toBe('Imported: 0 new sessions added.')
  })

  it('reports a file that is not JSON and changes nothing', async () => {
    const { wrapper, history } = setup()
    await importFile(wrapper, jsonFile('{oops'))
    expect(message(wrapper)).toBe('This file is not valid JSON.')
    expect(history.sessions).toEqual([])
  })

  it('reports JSON that is not a Math Trainer export', async () => {
    const { wrapper } = setup()
    await importFile(wrapper, jsonFile('{}'))
    expect(message(wrapper)).toBe('This is not a Math Trainer export file.')
  })

  it('reports a file that cannot be read', async () => {
    const { wrapper, history } = setup()
    const file = jsonFile(exportText([session('a')]))
    vi.spyOn(file, 'text').mockRejectedValue(new Error('read failed'))
    await importFile(wrapper, file)
    expect(message(wrapper)).toBe('The file could not be read.')
    expect(history.sessions).toEqual([])
  })

  it('keeps the current review schedule when asked to', async () => {
    const { wrapper, cards } = setup()
    await importFile(wrapper, jsonFile(exportText([session('a')], CARDS)))
    expect(document.body.textContent).toContain('Replace your review schedule?')
    await clickInDialog('Keep mine')
    expect(cards.cards).toEqual({})
    expect(message(wrapper)).toBe('Imported: 1 new session added.')
  })

  it('replaces the review schedule when confirmed', async () => {
    const { wrapper, cards } = setup()
    await importFile(wrapper, jsonFile(exportText([session('a')], CARDS)))
    await clickInDialog('Replace schedule')
    expect(Object.keys(cards.cards)).toEqual(['add.transfer'])
    expect(cards.cards['add.transfer']?.due).toBe(CARDS['add.transfer']?.due)
    expect(message(wrapper)).toBe('Imported: 1 new session added. Review schedule replaced.')
  })
})

describe('HistoryDataTools clear all', () => {
  it('deletes sessions and schedule only after confirmation', async () => {
    const { wrapper, history, cards } = setup()
    history.add(session('a'))
    cards.replaceAll(CARDS)
    const clear = wrapper.findAll('button').find((b) => b.text() === 'Clear all')

    await clear?.trigger('click')
    await flushPromises()
    await clickInDialog('Cancel')
    expect(history.sessions).toHaveLength(1)

    await clear?.trigger('click')
    await flushPromises()
    await clickInDialog('Delete everything')
    expect(history.sessions).toEqual([])
    expect(cards.cards).toEqual({})
    expect(message(wrapper)).toBe('All history and review data deleted.')
  })
})
