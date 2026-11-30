import { flushPromises, mount } from '@vue/test-utils'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createMemoryHistory, createRouter } from 'vue-router'
import { chain, withSkip } from '@/domain/flow'
import { DIAGRAM_CAPTIONS } from '@/domain/guide'
import { NOTES } from '@/domain/notes'
import type { Problem } from '@/domain/types'
import { renderDiagram } from '@/lib/mermaid'
import ExplanationPanel from './ExplanationPanel.vue'

// Mermaid needs a real browser to measure text, so the tests draw a stand-in SVG.
vi.mock('@/lib/mermaid', () => ({
  renderDiagram: vi.fn(async () => '<svg data-testid="drawn"></svg>'),
}))

const PROBLEM: Problem = {
  id: 'test-0',
  techniqueId: 'add.round-compensate',
  family: 'add',
  level: 2,
  prompt: '598 + 267',
  expr: '598+267',
  answer: { kind: 'number', value: 865, precision: 0, mode: 'exact' },
  explanation: ['Round 598 up to 600.', 'Add 267 to get 867.', 'Take back the extra 2.'],
  walkthrough: {
    worked: ['598 + 267', '= 600 + 267 − 2', '= 867 − 2', '= 865'],
    flow: chain(['598 + 267', 'round up 2', '867', 'take back 2', '865']),
  },
  shortcutFits: true,
}

const DECOY: Problem = {
  ...PROBLEM,
  shortcutFits: false,
  walkthrough: {
    ...PROBLEM.walkthrough,
    flow: withSkip(PROBLEM.walkthrough.flow, 'the round-up is large'),
  },
}

function setup(problem: Problem = PROBLEM) {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', component: { template: '<div />' } },
      { path: '/guide', name: 'guide', component: { template: '<div />' } },
    ],
  })
  return mount(ExplanationPanel, {
    props: { problem },
    global: { plugins: [router] },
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

describe('ExplanationPanel: Method', () => {
  it('opens on the steps for this problem, written out, and keeps the rest closed', () => {
    const wrapper = setup()
    expect(wrapper.get('[data-testid="steps"]').findAll('li')).toHaveLength(3)
    // Each row is the sign (empty for the problem itself) and the expression.
    const rows = wrapper.get('[data-testid="written-out"]').findAll('li')
    expect(rows.map((r) => r.findAll('span').map((s) => s.text()))).toEqual([
      ['', '598 + 267'],
      ['=', '600 + 267 − 2'],
      ['=', '867 − 2'],
      ['=', '865'],
    ])
    expect(wrapper.find('[data-testid="idea"]').exists()).toBe(false)
    expect(wrapper.find('[data-testid="diagram"]').exists()).toBe(false)
    expect(wrapper.text()).not.toContain('tempting shortcut')
  })

  it('warns when the tempting shortcut does not fit', () => {
    expect(setup(DECOY).text()).toContain('The tempting shortcut does not fit this one.')
  })
})

describe('ExplanationPanel: How it works', () => {
  it('gives the idea, another worked example and when to use the method', async () => {
    const wrapper = setup()
    await open(wrapper, 'How it works')
    expect(wrapper.get('[data-testid="idea"]').text()).toBe(NOTES['add.round-compensate'].idea)
    const example = wrapper.get('[data-testid="example"]').findAll('li')
    expect(example.length).toBeGreaterThanOrEqual(2)
    expect(example[0]?.text()).not.toBe(PROBLEM.prompt)
    const terms = wrapper.findAll('dt').map((t) => t.text())
    expect(terms).toEqual(['Use it when', 'Skip it when', 'Watch out'])
  })

  it('keeps the guide text behind a toggle, with a link to the full section', async () => {
    const wrapper = setup()
    await open(wrapper, 'How it works')
    expect(wrapper.find('.guide-prose').exists()).toBe(false)
    expect(wrapper.get('[data-testid="disclosure-title"]').text()).toContain('Guide section 5.2')

    await open(wrapper, 'Guide section 5.2')
    expect(wrapper.get('.guide-prose').text()).toContain('Common failure')
    expect(wrapper.get('.guide-prose code').text()).toBe('598 + 267')
    const link = wrapper.get('a[target="_blank"]')
    expect(link.attributes('href')).toMatch(/\/guide\?s=5-2-/)
    expect(link.attributes('rel')).toContain('noopener')
  })
})

describe('ExplanationPanel: Diagram', () => {
  it('draws this problem only once it is opened', async () => {
    const wrapper = setup()
    expect(renderDiagram).not.toHaveBeenCalled()
    await open(wrapper, 'Diagram')
    expect(renderDiagram).toHaveBeenCalledTimes(1)
    expect(renderDiagram).toHaveBeenCalledWith(
      expect.stringMatching(/\nflowchart TD\n[\s\S]*598 \+ 267/),
      expect.any(Boolean),
    )
    expect(wrapper.find('[data-testid="drawn"]').exists()).toBe(true)
    expect(wrapper.text()).not.toContain('dashed box')
  })

  it("explains the dashed box when the problem's shortcut is a dead end", async () => {
    const wrapper = setup(DECOY)
    await open(wrapper, 'Diagram')
    expect(wrapper.text()).toContain('The dashed box is the shortcut')
    expect(renderDiagram).toHaveBeenCalledWith(
      expect.stringContaining('tempting shortcut'),
      expect.any(Boolean),
    )
  })

  it("draws the guide's own diagram only when it is asked for", async () => {
    const wrapper = setup()
    await open(wrapper, 'Diagram')
    expect(wrapper.text()).toContain(`From the guide: ${DIAGRAM_CAPTIONS['5.5']}`)
    expect(renderDiagram).toHaveBeenCalledTimes(1)
    await open(wrapper, 'From the guide')
    expect(renderDiagram).toHaveBeenCalledTimes(2)
  })

  it('says so when the diagram cannot be drawn', async () => {
    vi.mocked(renderDiagram).mockRejectedValueOnce(new Error('no layout'))
    const wrapper = setup()
    await open(wrapper, 'Diagram')
    expect(wrapper.text()).toContain('The diagram could not be drawn.')
  })
})
