import { flushPromises, mount } from '@vue/test-utils'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { DIAGRAM_CAPTIONS } from '@/domain/guide'
import { renderDiagram } from '@/lib/mermaid'
import ExplanationPanel from './ExplanationPanel.vue'

// Mermaid needs a real browser to measure text, so the tests draw a stand-in SVG.
vi.mock('@/lib/mermaid', () => ({
  renderDiagram: vi.fn(async () => '<svg data-testid="drawn"></svg>'),
}))

const STEPS = ['Round 598 up to 600.', 'Add 267 to get 867.', 'Take back the extra 2.']

function setup(shortcutFits = true) {
  return mount(ExplanationPanel, {
    props: { steps: STEPS, shortcutFits, techniqueId: 'add.round-compensate' },
    attachTo: document.body,
  })
}

type Wrapper = ReturnType<typeof setup>

async function open(wrapper: Wrapper, title: string) {
  await wrapper
    .findAll('button')
    .find((b) => b.text().includes(title))
    ?.trigger('click')
  await flushPromises()
}

beforeEach(() => {
  document.body.innerHTML = ''
  vi.mocked(renderDiagram).mockClear()
})

describe('ExplanationPanel', () => {
  it('opens on the method for this problem and keeps the guide closed', () => {
    const wrapper = setup()
    expect(wrapper.get('[data-testid="steps"]').findAll('li')).toHaveLength(STEPS.length)
    expect(wrapper.find('.guide-prose').exists()).toBe(false)
    expect(wrapper.text()).not.toContain('tempting shortcut')
  })

  it('warns when the tempting shortcut does not fit', () => {
    expect(setup(false).text()).toContain('The tempting shortcut does not fit this one.')
  })

  it('shows the guide section when "How it works" is opened', async () => {
    const wrapper = setup()
    await open(wrapper, 'How it works')
    expect(wrapper.get('.guide-prose').text()).toContain('Common failure')
    expect(wrapper.get('.guide-prose code').text()).toBe('598 + 267')
    expect(wrapper.get('[data-testid="guide-source"]').text()).toContain('Guide section 5.2')
  })

  it('draws the diagram only once it is opened', async () => {
    const wrapper = setup()
    expect(renderDiagram).not.toHaveBeenCalled()
    await open(wrapper, 'Diagram')
    expect(renderDiagram).toHaveBeenCalledTimes(1)
    expect(renderDiagram).toHaveBeenCalledWith(
      expect.stringContaining('flowchart'),
      expect.any(Boolean),
    )
    expect(wrapper.find('[data-testid="drawn"]').exists()).toBe(true)
    expect(wrapper.text()).toContain(DIAGRAM_CAPTIONS['5.5'])
  })

  it('says so when the diagram cannot be drawn', async () => {
    vi.mocked(renderDiagram).mockRejectedValueOnce(new Error('no layout'))
    const wrapper = setup()
    await open(wrapper, 'Diagram')
    expect(wrapper.text()).toContain('The diagram could not be drawn.')
  })
})
