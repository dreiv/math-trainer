import { flushPromises, mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createMemoryHistory, createRouter } from 'vue-router'
import { review } from '@/domain/scheduler'
import type { Attempt, Grade, Session, TechniqueId } from '@/domain/types'
import { useCardsStore } from '@/stores/cards'
import { useHistoryStore } from '@/stores/history'
import HistoryView from './HistoryView.vue'

vi.mock('vue-chartjs', async () => {
  const { defineComponent, h } = await import('vue')
  return { Line: defineComponent({ setup: () => () => h('canvas') }) }
})

const Stub = { template: '<div />' }

function attempt(n: number, techniqueId: TechniqueId, grade: Grade): Attempt {
  return {
    problemId: `p-${n}`,
    techniqueId,
    family: techniqueId.startsWith('add') ? 'add' : 'mul',
    level: 2,
    prompt: `${n} + ${n}`,
    correctText: String(n * 2),
    givenText: null,
    timeMs: 2000,
    autoGrade: null,
    grade,
    error: null,
    relError: null,
  }
}

function session(id: string, day: string, patch: Partial<Session>, attempts: Attempt[]): Session {
  return {
    id,
    startedAt: `2026-01-${day}T10:00:00.000Z`,
    mode: 'mixed',
    level: 2,
    focus: null,
    seed: 1,
    plan: [],
    attempts,
    finishedAt: `2026-01-${day}T10:05:00.000Z`,
    ...patch,
  }
}

const THREE = [
  session('a', '01', {}, [
    attempt(1, 'add.transfer', 'right'),
    attempt(2, 'add.transfer', 'right'),
  ]),
  session('b', '02', { mode: 'focus', level: 3 }, [
    attempt(3, 'mul.midpoint', 'right'),
    attempt(4, 'mul.midpoint', 'wrong'),
  ]),
  session('c', '03', { mode: 'diagnostic' }, [attempt(5, 'add.transfer', 'close')]),
]

async function setup(sessions: Session[] = THREE) {
  const pinia = createPinia()
  setActivePinia(pinia)
  for (const s of sessions) useHistoryStore().add(s)
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', name: 'home', component: Stub },
      { path: '/history', name: 'history', component: HistoryView },
      { path: '/results/:id', name: 'results', component: Stub },
    ],
  })
  await router.push('/history')
  await router.isReady()
  const wrapper = mount(HistoryView, {
    global: { plugins: [pinia, router] },
    attachTo: document.body,
  })
  await flushPromises()
  return { wrapper, router }
}

type Wrapper = Awaited<ReturnType<typeof setup>>['wrapper']

const rows = (wrapper: Wrapper) => wrapper.findAll('[data-testid="session-row"]')

async function openTechniques(wrapper: Wrapper) {
  const tab = wrapper.findAll('[role="tab"]').find((t) => t.text() === 'Techniques')
  await tab?.trigger('mousedown', { button: 0 })
  await flushPromises()
}

beforeEach(() => {
  localStorage.clear()
  document.body.innerHTML = ''
})

describe('HistoryView', () => {
  it('shows an empty state with a link home when there is no history', async () => {
    const { wrapper } = await setup([])
    expect(wrapper.find('[data-testid="empty"]').exists()).toBe(true)
    expect(wrapper.find('[data-testid="session-list"]').exists()).toBe(false)
    expect(wrapper.get('[data-testid="empty"] a').attributes('href')).toBe('/')
  })

  it('lists the sessions newest first with mode, level, score and mean time', async () => {
    const { wrapper } = await setup()
    const list = rows(wrapper)
    expect(list).toHaveLength(3)

    expect(list[0]?.text()).toContain('Diagnostic')
    expect(list[0]?.text()).not.toContain('level')
    expect(list[0]?.text()).toContain('50 %')

    expect(list[1]?.text()).toContain('Focus')
    expect(list[1]?.text()).toContain('level 3')
    expect(list[1]?.text()).toContain('50 %')

    expect(list[2]?.text()).toContain('Mixed')
    expect(list[2]?.text()).toContain('level 2')
    expect(list[2]?.text()).toContain('100 %')
    expect(list[2]?.text()).toContain('mean 2.0 s')
  })

  it('links each session to its results and marks an unfinished one', async () => {
    const { wrapper } = await setup([
      ...THREE.slice(0, 2),
      session('open', '04', { finishedAt: null }, [attempt(6, 'add.transfer', 'right')]),
    ])
    const list = rows(wrapper)
    expect(list[0]?.get('a').attributes('href')).toBe('/results/open')
    expect(list[0]?.text()).toContain('unfinished')
    expect(list[1]?.text()).not.toContain('unfinished')
  })

  it('charts the scores oldest to newest', async () => {
    const { wrapper } = await setup()
    await vi.waitFor(() => expect(wrapper.find('[data-testid="chart"]').exists()).toBe(true))
    expect(wrapper.get('[data-testid="chart"] figcaption').text()).toBe(
      'Score of the last 3 sessions, oldest to newest: from 100 % to 50 %.',
    )
  })

  it('draws no chart for a single session', async () => {
    const { wrapper } = await setup(THREE.slice(0, 1))
    await new Promise((resolve) => setTimeout(resolve, 50))
    expect(wrapper.find('[data-testid="chart"]').exists()).toBe(false)
    expect(rows(wrapper)).toHaveLength(1)
  })

  it('shows the techniques tab weakest first with the next review date', async () => {
    const { wrapper } = await setup()
    useCardsStore().cards = {
      'add.transfer': review(undefined, 'right', new Date('2026-01-01T10:00:00Z')),
    }
    await openTechniques(wrapper)
    const table = wrapper.get('[data-testid="technique-table"]')
    const body = table.findAll('tbody tr')
    expect(body).toHaveLength(2)
    expect(body[0]?.text()).toContain('Difference of squares')
    expect(body[0]?.text()).toContain('50 %')
    expect(body[0]?.text()).toContain('–')
    expect(body[1]?.text()).toContain('Transfer between addends')
    expect(body[1]?.text()).toContain('66.7 %')
    expect(body[1]?.text()).toContain(new Date('2026-01-01T10:10:00.000Z').toLocaleDateString())
  })

  it('deletes a session only after the dialog is confirmed', async () => {
    const { wrapper } = await setup()
    const history = useHistoryStore()
    const trash = wrapper
      .findAll('button')
      .find((b) => b.attributes('aria-label')?.startsWith('Delete'))
    await trash?.trigger('click')
    await flushPromises()

    const cancel = [...document.body.querySelectorAll('button')].find(
      (b) => b.textContent?.trim() === 'Cancel',
    )
    cancel?.click()
    await flushPromises()
    expect(history.sessions).toHaveLength(3)

    await trash?.trigger('click')
    await flushPromises()
    const confirm = [...document.body.querySelectorAll('button')].find(
      (b) => b.textContent?.trim() === 'Delete',
    )
    confirm?.click()
    await flushPromises()
    expect(history.sessions).toHaveLength(2)
    expect(rows(wrapper)).toHaveLength(2)
  })

  it('offers export, import and clear all', async () => {
    const { wrapper } = await setup()
    const labels = wrapper.findAll('button').map((b) => b.text())
    expect(labels).toEqual(expect.arrayContaining(['Export', 'Import', 'Clear all']))
    expect(wrapper.find('[data-testid="import-input"]').exists()).toBe(true)
  })
})
