import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import MathText from './MathText.vue'

function setup(text: string) {
  return mount(MathText, { props: { text } })
}

describe('MathText', () => {
  it('sets equations apart from the words around them', () => {
    const wrapper = setup('Round up, then 600 + 267 = 867 is easy.')
    const math = wrapper.findAll('span span')
    expect(math.map((m) => m.text())).toEqual(['600 + 267 = 867'])
    expect(math[0]?.classes()).toContain('tabular-nums')
    expect(wrapper.text()).toBe('Round up, then 600 + 267 = 867 is easy.')
  })

  it('leaves a sentence with no equation alone', () => {
    const wrapper = setup('Numbers ending in 5 are easy to square.')
    expect(wrapper.findAll('span span')).toHaveLength(0)
  })

  it('keeps a short equation on one line and lets a long one wrap', () => {
    const short = setup('Take 50 × 50 = 2500.').get('span span')
    expect(short.classes()).toContain('whitespace-nowrap')
    const long = setup('Then 50 × 50 − 2 × 2 + 50 × 2 − 50 × 2 = 2496 at the end.').get('span span')
    expect(long.classes()).not.toContain('whitespace-nowrap')
  })
})
