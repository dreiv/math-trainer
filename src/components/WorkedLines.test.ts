import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import WorkedLines from './WorkedLines.vue'

describe('WorkedLines', () => {
  it('lines the signs up in one column and the expressions in another', () => {
    const wrapper = mount(WorkedLines, {
      props: { lines: ['√50 ≈ ?', '≈ 7.07', '= 7'], label: 'Worked' },
    })
    const rows = wrapper.findAll('li').map((li) => li.findAll('span').map((s) => s.text()))
    expect(rows).toEqual([
      ['', '√50 ≈ ?'],
      ['≈', '7.07'],
      ['=', '7'],
    ])
  })

  it('is a labelled list, and makes the problem line stand out', () => {
    const wrapper = mount(WorkedLines, { props: { lines: ['12 × 5', '= 60'], label: 'Example' } })
    expect(wrapper.get('ol').attributes('aria-label')).toBe('Example')
    const [first, second] = wrapper.findAll('li').map((li) => li.findAll('span')[1])
    expect(first?.classes()).toContain('font-semibold')
    expect(second?.classes()).not.toContain('font-semibold')
  })
})
