import { mount } from '@vue/test-utils'
import { useRegisterSW } from 'virtual:pwa-register/vue'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import PwaBanner from './PwaBanner.vue'

const sw = await vi.hoisted(async () => {
  const { ref } = await import('vue')
  return { needRefresh: ref(false), offlineReady: ref(false), updateServiceWorker: vi.fn() }
})

vi.mock('virtual:pwa-register/vue', () => ({ useRegisterSW: vi.fn(() => sw) }))

const HOUR_MS = 60 * 60 * 1000

function buttons(wrapper: ReturnType<typeof mount>): string[] {
  return wrapper.findAll('button').map((b) => b.text())
}

beforeEach(() => {
  sw.needRefresh.value = false
  sw.offlineReady.value = false
  sw.updateServiceWorker.mockClear()
  vi.mocked(useRegisterSW).mockClear()
})

afterEach(() => vi.useRealTimers())

describe('PwaBanner', () => {
  it('shows nothing until the service worker has something to say', () => {
    const wrapper = mount(PwaBanner)
    expect(wrapper.find('[data-testid="pwa-banner"]').exists()).toBe(false)
    expect(wrapper.attributes('role')).toBe('status')
  })

  it('says the app works offline and can be dismissed', async () => {
    const wrapper = mount(PwaBanner)
    sw.offlineReady.value = true
    await wrapper.vm.$nextTick()
    expect(wrapper.get('[data-testid="pwa-banner"]').text()).toContain('Ready to work offline.')
    expect(buttons(wrapper)).toEqual(['Dismiss'])

    await wrapper.get('button').trigger('click')
    expect(wrapper.find('[data-testid="pwa-banner"]').exists()).toBe(false)
    expect(sw.offlineReady.value).toBe(false)
  })

  it('offers a new version and reloads only when asked', async () => {
    const wrapper = mount(PwaBanner)
    sw.needRefresh.value = true
    await wrapper.vm.$nextTick()
    expect(wrapper.get('[data-testid="pwa-banner"]').text()).toContain(
      'A new version is available.',
    )
    expect(buttons(wrapper)).toEqual(['Reload', 'Later'])
    expect(sw.updateServiceWorker).not.toHaveBeenCalled()

    await wrapper.findAll('button')[0]?.trigger('click')
    expect(sw.updateServiceWorker).toHaveBeenCalledTimes(1)
  })

  it('lets the update wait', async () => {
    const wrapper = mount(PwaBanner)
    sw.needRefresh.value = true
    await wrapper.vm.$nextTick()

    await wrapper.findAll('button')[1]?.trigger('click')
    expect(wrapper.find('[data-testid="pwa-banner"]').exists()).toBe(false)
    expect(sw.needRefresh.value).toBe(false)
    expect(sw.updateServiceWorker).not.toHaveBeenCalled()
  })

  it('checks for a new version every hour', () => {
    vi.useFakeTimers()
    mount(PwaBanner)
    const update = vi.fn(() => Promise.resolve())
    const registration = { update } as unknown as ServiceWorkerRegistration
    vi.mocked(useRegisterSW).mock.calls.at(-1)?.[0]?.onRegisteredSW?.('/sw.js', registration)

    vi.advanceTimersByTime(HOUR_MS - 1)
    expect(update).not.toHaveBeenCalled()
    vi.advanceTimersByTime(1)
    expect(update).toHaveBeenCalledTimes(1)
    vi.advanceTimersByTime(HOUR_MS)
    expect(update).toHaveBeenCalledTimes(2)
  })

  it('does not fail an update check while offline', async () => {
    vi.useFakeTimers()
    mount(PwaBanner)
    const update = vi.fn(() => Promise.reject(new TypeError('Failed to fetch')))
    const registration = { update } as unknown as ServiceWorkerRegistration
    vi.mocked(useRegisterSW).mock.calls.at(-1)?.[0]?.onRegisteredSW?.('/sw.js', registration)

    await vi.advanceTimersByTimeAsync(HOUR_MS)
    expect(update).toHaveBeenCalledTimes(1)
  })
})
