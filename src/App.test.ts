import { flushPromises, mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it } from 'vitest'
import { createMemoryHistory, createRouter } from 'vue-router'
import { storageFailed } from '@/stores/storage'
import App from './App.vue'

const Stub = { template: '<div />' }

async function setup(path = '/') {
  const pinia = createPinia()
  setActivePinia(pinia)
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', name: 'home', component: Stub },
      { path: '/history', name: 'history', meta: { title: 'History' }, component: Stub },
      { path: '/guide', name: 'guide', meta: { title: 'Guide' }, component: Stub },
    ],
  })
  await router.push(path)
  await router.isReady()
  const wrapper = mount(App, { global: { plugins: [pinia, router] }, attachTo: document.body })
  await flushPromises()
  return { wrapper, router }
}

beforeEach(() => {
  localStorage.clear()
  storageFailed.value = false
  document.documentElement.classList.remove('dark')
  document.body.innerHTML = ''
})

describe('App', () => {
  it('titles the document after the route', async () => {
    const { router } = await setup()
    expect(document.title).toBe('Math Trainer')
    await router.push('/history')
    await flushPromises()
    expect(document.title).toBe('History · Math Trainer')
    await router.push('/')
    await flushPromises()
    expect(document.title).toBe('Math Trainer')
  })

  it('toggles the dark class, remembers it and renames the button', async () => {
    const { wrapper } = await setup()
    const toggle = wrapper.get('[data-testid="theme-toggle"]')
    expect(toggle.attributes('aria-label')).toBe('Switch to dark theme')
    expect(document.documentElement.classList.contains('dark')).toBe(false)

    await toggle.trigger('click')
    await flushPromises()
    expect(document.documentElement.classList.contains('dark')).toBe(true)
    expect(localStorage.getItem('vueuse-color-scheme')).toBe('dark')
    expect(toggle.attributes('aria-label')).toBe('Switch to light theme')

    await toggle.trigger('click')
    await flushPromises()
    expect(document.documentElement.classList.contains('dark')).toBe(false)
    expect(localStorage.getItem('vueuse-color-scheme')).toBe('auto')
  })

  it('starts dark when the choice was saved', async () => {
    localStorage.setItem('vueuse-color-scheme', 'dark')
    await setup()
    expect(document.documentElement.classList.contains('dark')).toBe(true)
  })

  it('has a skip link that moves focus to the main content', async () => {
    const { wrapper } = await setup()
    const skip = wrapper.findAll('button').find((b) => b.text() === 'Skip to content')
    await skip?.trigger('click')
    expect(document.activeElement).toBe(wrapper.get('main').element)
  })

  it('marks the current page link', async () => {
    const { wrapper } = await setup('/history')
    const link = wrapper.findAll('nav a').find((a) => a.text() === 'History')
    expect(link?.attributes('aria-current')).toBe('page')
  })

  it('links to the guide from the main nav', async () => {
    const { wrapper } = await setup('/guide')
    const link = wrapper.findAll('nav a').find((a) => a.text() === 'Guide')
    expect(link?.attributes('aria-current')).toBe('page')
    expect(document.title).toBe('Guide · Math Trainer')
  })

  it('shows a dismissible banner when the browser storage fails', async () => {
    const { wrapper } = await setup()
    expect(wrapper.find('[data-testid="storage-banner"]').exists()).toBe(false)

    storageFailed.value = true
    await flushPromises()
    const banner = wrapper.get('[data-testid="storage-banner"]')
    expect(banner.attributes('role')).toBe('alert')

    await banner
      .findAll('button')
      .find((b) => b.text() === 'Dismiss')
      ?.trigger('click')
    expect(wrapper.find('[data-testid="storage-banner"]').exists()).toBe(false)
  })
})
