import { flushPromises, mount } from '@vue/test-utils'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createMemoryHistory, createRouter } from 'vue-router'
import { generate } from '@/domain/generators'
import { NOTES } from '@/domain/notes'
import { makeRng } from '@/domain/rng'
import { TECHNIQUES } from '@/domain/techniques'
import type { Problem } from '@/domain/types'
import { renderDiagram } from '@/lib/mermaid'
import ExplanationPanel from './ExplanationPanel.vue'

// Mermaid needs a real browser to measure text, so the tests draw a stand-in SVG.
vi.mock('@/lib/mermaid', () => ({
  renderDiagram: vi.fn(async () => '<svg data-testid="drawn"></svg>'),
}))

function setup(problem: Problem) {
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

async function open(wrapper: ReturnType<typeof setup>, title: string) {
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

describe('ExplanationPanel for every technique', () => {
  it.each(TECHNIQUES.map((t) => [t.id, t] as const))('explains %s', async (_id, technique) => {
    const problem = generate(technique.id, technique.minLevel, makeRng(7), 'smoke-0')
    const wrapper = setup(problem)
    await open(wrapper, 'How it works')
    await open(wrapper, 'Diagram')
    expect(wrapper.get('[data-testid="steps"]').findAll('li').length).toBeGreaterThanOrEqual(2)
    expect(wrapper.get('[data-testid="idea"]').text()).toBe(NOTES[technique.id].idea)
    expect(wrapper.get('[data-testid="example"]').findAll('li').length).toBeGreaterThanOrEqual(2)
    expect(renderDiagram).toHaveBeenCalledWith(
      expect.stringMatching(/\nflowchart TD\n/),
      expect.any(Boolean),
    )
  })
})
