import { flushPromises, mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createMemoryHistory, createRouter } from 'vue-router'
import { formatAnswer } from '@/domain/format'
import type { Settings } from '@/domain/types'
import { useSessionStore } from '@/stores/session'
import { useSettingsStore } from '@/stores/settings'
import SessionView from './SessionView.vue'

const Stub = { template: '<div />' }
const BASE: Settings = {
  questionCount: 5,
  level: 1,
  mode: 'mixed',
  focus: null,
  showTechnique: false,
}

async function setup(patch: Partial<Settings> = {}, begin = true) {
  const pinia = createPinia()
  setActivePinia(pinia)
  if (begin) useSessionStore().start({ ...BASE, ...patch }, { seed: 77 })
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', name: 'home', component: Stub },
      { path: '/session', name: 'session', component: SessionView },
      { path: '/results/:id', name: 'results', component: Stub },
    ],
  })
  await router.push('/session')
  await router.isReady()
  const wrapper = mount(SessionView, {
    global: { plugins: [pinia, router] },
    attachTo: document.body,
  })
  await flushPromises()
  return { wrapper, router, store: useSessionStore() }
}

type Wrapper = Awaited<ReturnType<typeof setup>>['wrapper']
const button = (wrapper: Wrapper, text: string) =>
  wrapper.findAll('button').find((b) => b.text().includes(text))
const press = async (key: string, init: KeyboardEventInit = {}) => {
  window.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, ...init }))
  await flushPromises()
}

async function toStopped(wrapper: Wrapper) {
  await button(wrapper, 'Stop')?.trigger('click')
  await flushPromises()
}

async function typeAndRespond(wrapper: Wrapper, text: string) {
  await wrapper.get('#answer').setValue(text)
  await button(wrapper, 'Respond')?.trigger('click')
  await flushPromises()
}

const correctText = (store: ReturnType<typeof useSessionStore>) =>
  store.current ? formatAnswer(store.current.answer) : ''

beforeEach(() => {
  localStorage.clear()
  document.body.innerHTML = ''
})
afterEach(() => {
  vi.useRealTimers()
})

describe('SessionView', () => {
  it('shows the prompt, progress and a Stop button while asking', async () => {
    const { wrapper, store } = await setup()
    expect(wrapper.get('[data-testid="prompt"]').text()).toBe(store.current?.prompt)
    expect(wrapper.get('[data-testid="progress-text"]').text()).toBe('1 / 5')
    expect(button(wrapper, 'Stop')).toBeDefined()
    expect(wrapper.find('#answer').exists()).toBe(false)
  })

  it('shows the technique title only when the setting is on', async () => {
    const off = await setup()
    expect(off.wrapper.find('[data-testid="hint"]').exists()).toBe(false)
    off.wrapper.unmount()
    const pinia = createPinia()
    setActivePinia(pinia)
    useSettingsStore().settings.showTechnique = true
    useSessionStore().start(BASE, { seed: 77 })
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [{ path: '/', name: 'home', component: SessionView }],
    })
    await router.push('/')
    const wrapper = mount(SessionView, { global: { plugins: [pinia, router] } })
    expect(wrapper.find('[data-testid="hint"]').exists()).toBe(true)
  })

  it('Stop reveals the answer input and freezes the phase', async () => {
    const { wrapper, store } = await setup()
    await toStopped(wrapper)
    expect(store.phase).toBe('stopped')
    expect(wrapper.find('#answer').exists()).toBe(true)
    expect(button(wrapper, 'Stop')).toBeUndefined()
    expect(document.activeElement).toBe(wrapper.get('#answer').element)
  })

  it('Space stops the timer', async () => {
    const { wrapper, store } = await setup()
    await press(' ')
    expect(store.phase).toBe('stopped')
    expect(wrapper.find('#answer').exists()).toBe(true)
  })

  it('a typed correct answer is revealed and the auto grade is pre-selected', async () => {
    const { wrapper, store } = await setup()
    await toStopped(wrapper)
    await typeAndRespond(wrapper, correctText(store))
    expect(wrapper.get('[data-testid="correct"]').text()).toBe(correctText(store))
    expect(wrapper.get('[data-testid="steps"]').findAll('li').length).toBeGreaterThanOrEqual(2)
    expect(wrapper.find('[data-testid="auto-badge"]').exists()).toBe(true)
    expect(wrapper.get('[data-testid="grade-feedback"]').text()).toContain('Right')
    expect(button(wrapper, 'Next')?.attributes('disabled')).toBeUndefined()
    expect(wrapper.get('[data-testid="error"]').text()).toBe('0')
  })

  it('keeps Next disabled until a grade is chosen when nothing was typed', async () => {
    const { wrapper } = await setup()
    await toStopped(wrapper)
    await button(wrapper, 'Respond')?.trigger('click')
    await flushPromises()
    expect(wrapper.find('[data-testid="auto-badge"]').exists()).toBe(false)
    expect(button(wrapper, 'Next')?.attributes('disabled')).toBeDefined()
    expect(wrapper.find('[data-testid="error"]').exists()).toBe(false)
    await press('2')
    expect(button(wrapper, 'Next')?.attributes('disabled')).toBeUndefined()
    expect(wrapper.get('[data-testid="grade-feedback"]').text()).toContain('Close')
  })

  it('keys 1, 2 and 3 choose Right, Close and Wrong', async () => {
    const { wrapper } = await setup()
    await toStopped(wrapper)
    await button(wrapper, 'Respond')?.trigger('click')
    await flushPromises()
    for (const [key, word] of [
      ['1', 'Right'],
      ['2', 'Close'],
      ['3', 'Wrong'],
    ] as const) {
      await press(key)
      expect(wrapper.get('[data-testid="grade-feedback"]').text()).toContain(word)
    }
  })

  it('Enter responds, then Enter again confirms and moves on', async () => {
    const { wrapper, store } = await setup()
    await press('Enter')
    expect(store.phase).toBe('stopped')
    await wrapper.get('#answer').setValue(correctText(store))
    await wrapper.get('#answer').trigger('keydown', { key: 'Enter' })
    await flushPromises()
    expect(store.phase).toBe('revealed')
    await press('Enter')
    expect(store.index).toBe(1)
    expect(store.phase).toBe('asking')
    expect(wrapper.get('[data-testid="progress-text"]').text()).toBe('2 / 5')
  })

  it('shows a message and stays on the problem for an invalid answer', async () => {
    const { wrapper, store } = await setup({ mode: 'focus', focus: 'mul.partial-products' })
    await toStopped(wrapper)
    await typeAndRespond(wrapper, 'abc')
    expect(store.phase).toBe('stopped')
    expect(wrapper.get('#answer-error').text()).toContain('not a valid answer')
    expect(wrapper.get('#answer').attributes('aria-invalid')).toBe('true')
    await wrapper.get('#answer').setValue('12')
    expect(wrapper.get('#answer-error').text()).toBe('')
  })

  it('shows error and relative error for a near miss', async () => {
    const { wrapper, store } = await setup({ mode: 'focus', focus: 'mul.partial-products' })
    await toStopped(wrapper)
    const value = store.current?.answer.kind === 'number' ? store.current.answer.value : 0
    await typeAndRespond(wrapper, String(value + 1))
    expect(wrapper.get('[data-testid="error"]').text()).toBe('+1')
    expect(wrapper.get('[data-testid="rel-error"]').text()).toMatch(/%$/)
    expect(wrapper.get('[data-testid="grade-feedback"]').text()).toContain('Close')
  })

  it('goes to the results after the last problem is confirmed', async () => {
    const { wrapper, router, store } = await setup()
    for (let i = 0; i < 5; i++) {
      await toStopped(wrapper)
      await typeAndRespond(wrapper, correctText(store))
      await button(wrapper, 'Next')?.trigger('click')
      await flushPromises()
    }
    expect(router.currentRoute.value.name).toBe('results')
    expect(router.currentRoute.value.params.id).toBe(store.session?.id)
    expect(store.session?.attempts).toHaveLength(5)
  })

  it('redirects to Home when there is no session', async () => {
    const { router } = await setup({}, false)
    expect(router.currentRoute.value.name).toBe('home')
  })

  it('timer text advances while asking and freezes after Stop', async () => {
    vi.useFakeTimers({
      toFake: ['setTimeout', 'requestAnimationFrame', 'cancelAnimationFrame', 'performance'],
    })
    const { wrapper } = await setup()
    const before = wrapper.get('[data-testid="timer"]').text()
    vi.advanceTimersByTime(3000)
    await flushPromises()
    const running = wrapper.get('[data-testid="timer"]').text()
    expect(running).not.toBe(before)
    await toStopped(wrapper)
    const frozen = wrapper.get('[data-testid="timer"]').text()
    vi.advanceTimersByTime(3000)
    await flushPromises()
    expect(wrapper.get('[data-testid="timer"]').text()).toBe(frozen)
  })
})
