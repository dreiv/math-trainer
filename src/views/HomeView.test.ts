import { DOMWrapper, flushPromises, mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it } from 'vitest'
import { createMemoryHistory, createRouter } from 'vue-router'
import { review } from '@/domain/scheduler'
import { useCardsStore } from '@/stores/cards'
import { useSessionStore } from '@/stores/session'
import { useSettingsStore } from '@/stores/settings'
import HomeView from './HomeView.vue'

const Stub = { template: '<div />' }

function setup() {
  const pinia = createPinia()
  setActivePinia(pinia)
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', name: 'home', component: HomeView },
      { path: '/session', name: 'session', component: Stub },
    ],
  })
  const wrapper = mount(HomeView, { global: { plugins: [pinia, router] } })
  return { wrapper, router }
}

type Wrapper = ReturnType<typeof setup>['wrapper']

const button = (wrapper: Wrapper, text: string) =>
  wrapper.findAll('button').find((b) => b.text().includes(text))

/** The button with exactly `text` inside the option group labelled `group`. */
function option(wrapper: Wrapper, group: string, text: string) {
  const root = wrapper.findAll('p').find((p) => p.text() === group)?.element.parentElement
  const target = [...(root?.querySelectorAll('button') ?? [])].find(
    (b) => b.textContent?.trim() === text,
  )
  return target ? new DOMWrapper(target) : undefined
}

beforeEach(() => {
  localStorage.clear()
})

describe('HomeView', () => {
  it('starts a session and navigates to the session route', async () => {
    const { wrapper, router } = setup()
    await router.push('/')
    await button(wrapper, 'Start')?.trigger('click')
    await flushPromises()
    expect(router.currentRoute.value.name).toBe('session')
    const session = useSessionStore()
    expect(session.isOpen).toBe(true)
    expect(session.problems).toHaveLength(10)
  })

  it('uses the chosen mode, level and count', async () => {
    const { wrapper, router } = setup()
    await router.push('/')
    await option(wrapper, 'Level', '3')?.trigger('click')
    await option(wrapper, 'Questions', '5')?.trigger('click')
    await button(wrapper, 'Start')?.trigger('click')
    await flushPromises()
    const session = useSessionStore().session
    expect(session?.level).toBe(3)
    expect(session?.plan).toHaveLength(5)
    expect(useSettingsStore().settings).toMatchObject({ level: 3, questionCount: 5 })
  })

  it('shows the focus picker only in focus mode and starts with that focus', async () => {
    const { wrapper, router } = setup()
    await router.push('/')
    expect(wrapper.find('select#focus').exists()).toBe(false)
    await button(wrapper, 'Focus')?.trigger('click')
    const select = wrapper.find('select#focus')
    expect(select.exists()).toBe(true)
    await select.setValue('mul.midpoint')
    await button(wrapper, 'Start')?.trigger('click')
    await flushPromises()
    const session = useSessionStore().session
    expect(session?.mode).toBe('focus')
    expect(session?.focus).toBe('mul.midpoint')
    expect(session?.plan.every((e) => e.techniqueId === 'mul.midpoint')).toBe(true)
  })

  it('hides level and count in diagnostic mode and plans the 13 problems', async () => {
    const { wrapper, router } = setup()
    await router.push('/')
    await button(wrapper, 'Diagnostic')?.trigger('click')
    expect(wrapper.text()).not.toContain('Questions')
    await button(wrapper, 'Start')?.trigger('click')
    await flushPromises()
    expect(useSessionStore().problems).toHaveLength(13)
  })

  it('offers Resume for an open session and goes back to it', async () => {
    const { wrapper, router } = setup()
    useSessionStore().start(
      { questionCount: 5, level: 1, mode: 'mixed', focus: null, showTechnique: false },
      { seed: 5 },
    )
    await router.push('/')
    await flushPromises()
    expect(wrapper.text()).toContain('Session in progress')
    expect(wrapper.text()).toContain('0 of 5 answered')
    await button(wrapper, 'Resume')?.trigger('click')
    await flushPromises()
    expect(router.currentRoute.value.name).toBe('session')
  })

  it('has no Resume card without an open session', async () => {
    const { wrapper } = setup()
    expect(wrapper.text()).not.toContain('Session in progress')
  })

  it('shows how many techniques are due today', async () => {
    const { wrapper } = setup()
    expect(wrapper.get('[data-testid="due-today"]').text()).toBe('Nothing due today.')
    const cards = useCardsStore()
    cards.cards = {
      'mul.midpoint': review(undefined, 'wrong', new Date('2026-01-01T10:00:00Z')),
      'add.transfer': review(undefined, 'right', new Date('2026-01-01T10:00:00Z')),
    }
    await flushPromises()
    expect(wrapper.get('[data-testid="due-today"]').text()).toBe('2 techniques due today.')
  })
})
