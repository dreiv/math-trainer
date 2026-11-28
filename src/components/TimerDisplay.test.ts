import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import TimerDisplay from './TimerDisplay.vue'

const clock = (wrapper: { get(selector: string): { text(): string } }) =>
  wrapper.get('[data-testid="timer"]').text()

describe('TimerDisplay', () => {
  it('shows the frozen time once stopped', () => {
    const wrapper = mount(TimerDisplay, { props: { startedAtMs: 0, frozenMs: 7300 } })
    expect(clock(wrapper)).toBe('00:07.3')
  })

  it('follows the frozen time when it changes', async () => {
    const wrapper = mount(TimerDisplay, { props: { startedAtMs: 0, frozenMs: 7300 } })
    await wrapper.setProps({ frozenMs: 65_400 })
    expect(clock(wrapper)).toBe('01:05.4')
  })

  it('counts from the start while running', () => {
    const wrapper = mount(TimerDisplay, {
      props: { startedAtMs: performance.now() - 61_000, frozenMs: null },
    })
    expect(clock(wrapper)).toMatch(/^01:01\.\d$/)
    wrapper.unmount()
  })
})
