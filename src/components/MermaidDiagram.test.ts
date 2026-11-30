import { flushPromises, mount } from '@vue/test-utils'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { renderDiagram } from '@/lib/mermaid'
import MermaidDiagram from './MermaidDiagram.vue'

vi.mock('@/lib/mermaid', () => ({
  renderDiagram: vi.fn(
    async () => '<svg viewBox="0 0 640.5 300" style="max-width: 640.5px"></svg>',
  ),
}))

async function setup(props: { source: string; minScale?: number }) {
  const wrapper = mount(MermaidDiagram, { props })
  await flushPromises()
  return wrapper
}

beforeEach(() => vi.mocked(renderDiagram).mockClear())

describe('MermaidDiagram', () => {
  it('draws the source it is given', async () => {
    const wrapper = await setup({ source: 'flowchart TD\n  a --> b' })
    expect(renderDiagram).toHaveBeenCalledWith('flowchart TD\n  a --> b', expect.any(Boolean))
    expect(wrapper.find('[data-testid="diagram"] svg').exists()).toBe(true)
  })

  it('lets the diagram shrink to fit unless it is given a minimum scale', async () => {
    const wrapper = await setup({ source: 'flowchart TD\n  a --> b' })
    expect(wrapper.get('[data-testid="diagram"] > div').attributes('style') ?? '').not.toContain(
      'min-width',
    )
  })

  it('keeps a diagram from shrinking below its minimum scale, so it scrolls instead', async () => {
    const wrapper = await setup({ source: 'flowchart TD\n  a --> b', minScale: 0.7 })
    const inner = wrapper.get('[data-testid="diagram"] > div')
    expect(inner.attributes('style')).toContain('min-width: 448px')
  })

  it('says so when the diagram cannot be drawn', async () => {
    vi.mocked(renderDiagram).mockRejectedValueOnce(new Error('no layout'))
    const wrapper = await setup({ source: 'not a diagram' })
    expect(wrapper.text()).toContain('The diagram could not be drawn.')
  })
})
