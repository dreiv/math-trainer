import { flushPromises, mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it } from 'vitest'
import { createMemoryHistory, createRouter } from 'vue-router'
import type { Attempt, Grade, Session, TechniqueId } from '@/domain/types'
import { useHistoryStore } from '@/stores/history'
import { useSessionStore } from '@/stores/session'
import ResultsView from './ResultsView.vue'

const Stub = { template: '<div />' }

function attempt(
  n: number,
  techniqueId: TechniqueId,
  grade: Grade,
  extra: Partial<Attempt> = {},
): Attempt {
  return {
    problemId: `1-${n}`,
    techniqueId,
    family: techniqueId.startsWith('add') ? 'add' : 'mul',
    level: 2,
    prompt: `${n} + ${n}`,
    correctText: String(n * 2),
    givenText: grade === 'right' ? String(n * 2) : '0',
    timeMs: 2000,
    autoGrade: grade,
    grade,
    error: null,
    relError: null,
    ...extra,
  }
}

function session(patch: Partial<Session> = {}, attempts: Attempt[] = []): Session {
  return {
    id: 's1',
    startedAt: '2026-01-02T10:00:00.000Z',
    mode: 'mixed',
    level: 2,
    focus: null,
    seed: 1,
    plan: [],
    attempts,
    finishedAt: '2026-01-02T10:05:00.000Z',
    ...patch,
  }
}

async function setup(sessions: Session[], id = 's1') {
  const pinia = createPinia()
  setActivePinia(pinia)
  for (const s of sessions) useHistoryStore().add(s)
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', name: 'home', component: Stub },
      { path: '/session', name: 'session', component: Stub },
      { path: '/history', name: 'history', component: Stub },
      { path: '/results/:id', name: 'results', component: ResultsView },
    ],
  })
  await router.push(`/results/${id}`)
  await router.isReady()
  const wrapper = mount(ResultsView, { global: { plugins: [pinia, router] } })
  await flushPromises()
  return { wrapper, router }
}

const text = (w: Awaited<ReturnType<typeof setup>>['wrapper'], id: string) =>
  w.get(`[data-testid="${id}"]`).text()

describe('ResultsView', () => {
  beforeEach(() => localStorage.clear())

  it('shows the score, counts and median time', async () => {
    const { wrapper } = await setup([
      session({}, [
        attempt(1, 'add.transfer', 'right', { timeMs: 1000 }),
        attempt(2, 'add.transfer', 'right', { timeMs: 3000 }),
        attempt(3, 'mul.midpoint', 'close'),
        attempt(4, 'mul.midpoint', 'wrong'),
      ]),
    ])
    expect(text(wrapper, 'percent')).toBe('62.5 %')
    expect(text(wrapper, 'points')).toContain('2.5 / 4')
    expect(text(wrapper, 'right-count')).toBe('2')
    expect(text(wrapper, 'close-count')).toBe('1')
    expect(text(wrapper, 'wrong-count')).toBe('1')
    expect(text(wrapper, 'median')).toBe('2.0 s')
    expect(wrapper.find('[data-testid="hint"]').exists()).toBe(true)
    expect(wrapper.findAll('[data-testid="attempts"] tbody tr')).toHaveLength(4)
  })

  it('marks skipped answers and overridden grades', async () => {
    const { wrapper } = await setup([
      session({}, [
        attempt(1, 'add.transfer', 'right', { givenText: null, autoGrade: null }),
        attempt(2, 'add.transfer', 'right', { autoGrade: 'wrong' }),
      ]),
    ])
    expect(text(wrapper, 'attempts')).toContain('skipped')
    expect(wrapper.findAll('[data-testid="overridden"]')).toHaveLength(1)
  })

  it('shows a dash for the median when nothing was right', async () => {
    const { wrapper } = await setup([session({}, [attempt(1, 'add.transfer', 'wrong')])])
    expect(text(wrapper, 'median')).toBe('–')
  })

  it('lists the weakest techniques for a diagnostic, without a level hint', async () => {
    const { wrapper } = await setup([
      session({ mode: 'diagnostic' }, [
        attempt(1, 'add.transfer', 'right'),
        attempt(2, 'mul.midpoint', 'wrong'),
        attempt(3, 'add.decimals', 'close'),
        attempt(4, 'add.place-value', 'wrong'),
        attempt(5, 'add.place-value', 'right'),
      ]),
    ])
    const items = wrapper.findAll('[data-testid="practise"] li')
    expect(items).toHaveLength(3)
    expect(items[0]?.text()).toContain('0 % right')
    expect(items[0]?.text()).toContain('Guide section')
    expect(wrapper.find('[data-testid="hint"]').exists()).toBe(false)
  })

  it('does not show "what to practise" outside diagnostic mode', async () => {
    const { wrapper } = await setup([session({}, [attempt(1, 'add.transfer', 'wrong')])])
    expect(wrapper.find('[data-testid="practise"]').exists()).toBe(false)
  })

  it('shows a message and a link home for an unknown id', async () => {
    const { wrapper } = await setup([session({}, [attempt(1, 'add.transfer', 'right')])], 'nope')
    expect(wrapper.find('[data-testid="missing"]').exists()).toBe(true)
    expect(wrapper.get('a').attributes('href')).toBe('/')
  })

  it('practice again starts a new session with the same settings and opens it', async () => {
    const { wrapper, router } = await setup([
      session({ level: 3 }, [attempt(1, 'add.transfer', 'right')]),
    ])
    const again = wrapper.findAll('button').find((b) => b.text().includes('Practice again'))
    await again?.trigger('click')
    await flushPromises()
    const store = useSessionStore()
    expect(store.isOpen).toBe(true)
    expect(store.session?.level).toBe(3)
    expect(store.session?.id).not.toBe('s1')
    expect(router.currentRoute.value.name).toBe('session')
  })
})
