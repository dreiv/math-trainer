import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createMemoryHistory, createRouter } from 'vue-router'
import { GUIDE_CHAPTERS } from '@/lib/guide'
import GuideView from './GuideView.vue'

// Mermaid needs a real browser to measure text, so the tests draw a stand-in SVG.
vi.mock('@/lib/mermaid', () => ({
  renderDiagram: vi.fn(async () => '<svg data-testid="drawn"></svg>'),
}))

const Stub = { template: '<div />' }
const scrolled: string[] = []

/** A browser that sees every diagram as "near the screen" as soon as it is watched. */
class NearScreen {
  constructor(private readonly callback: IntersectionObserverCallback) {}
  observe(target: Element): void {
    this.callback([{ isIntersecting: true, target } as IntersectionObserverEntry], this as never)
  }
  unobserve(): void {}
  disconnect(): void {}
  takeRecords(): IntersectionObserverEntry[] {
    return []
  }
}

beforeEach(() => {
  scrolled.length = 0
  vi.stubGlobal('IntersectionObserver', NearScreen)
  HTMLElement.prototype.scrollIntoView = function (this: HTMLElement) {
    scrolled.push(this.id)
  }
})
afterEach(() => vi.unstubAllGlobals())

async function setup(path = '/guide') {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', name: 'home', component: Stub },
      { path: '/guide', name: 'guide', component: GuideView },
    ],
  })
  await router.push(path)
  await router.isReady()
  const wrapper = mount(GuideView, { global: { plugins: [router] }, attachTo: document.body })
  await flushPromises()
  return { wrapper, router }
}

const tocLink = (wrapper: Awaited<ReturnType<typeof setup>>['wrapper'], text: string) =>
  wrapper.findAll('nav a').find((a) => a.text().includes(text))

describe('GuideView', () => {
  it('shows the whole guide as one document, with no accordion', async () => {
    const { wrapper } = await setup()
    expect(wrapper.get('h1').text()).toBe('Guide')
    expect(wrapper.findAll('article')).toHaveLength(GUIDE_CHAPTERS.length)
    expect(wrapper.findAll('[aria-expanded]')).toHaveLength(0)
    // The first and the last chapter are both on the page, nothing is hidden behind a click.
    expect(wrapper.text()).toContain('The aim is not to collect more tricks')
    expect(wrapper.text()).toContain('Sources and evidence notes')
  })

  it('lists every chapter in the table of contents, as links to that chapter', async () => {
    const { wrapper } = await setup()
    const links = wrapper.findAll('nav a')
    expect(links).toHaveLength(GUIDE_CHAPTERS.length)
    expect(links[0]?.text()).toBe('Start here')
    expect(links[0]?.attributes('href')).toContain('/guide?s=start-here')
    expect(wrapper.find('nav').text()).not.toContain('↑')
  })

  it('does not repeat the guide’s own plain-text contents', async () => {
    const { wrapper } = await setup()
    expect(wrapper.findAll('h2').map((h) => h.text())).not.toContain('Contents')
  })

  it('makes every heading a link to itself', async () => {
    const { wrapper } = await setup()
    const headings = wrapper.findAll('h2, h3')
    expect(headings.length).toBeGreaterThan(50)
    for (const heading of headings) {
      const link = heading.get('a')
      expect(link.attributes('data-target')).toBe(heading.attributes('id'))
      expect(link.attributes('href')).toContain(`s=${heading.attributes('id')}`)
    }
  })

  it('jumps to a chapter from the contents and puts it in the address', async () => {
    const { wrapper, router } = await setup()
    await tocLink(wrapper, 'Multiplication and squares')?.trigger('click')
    await flushPromises()
    expect(router.currentRoute.value.query.s).toBe('7-multiplication-and-squares')
    expect(scrolled).toEqual(['7-multiplication-and-squares'])
  })

  it('jumps again when the same link is clicked a second time', async () => {
    const { wrapper } = await setup()
    const link = tocLink(wrapper, 'Addition')
    await link?.trigger('click')
    await flushPromises()
    await link?.trigger('click')
    await flushPromises()
    expect(scrolled).toEqual(['5-addition', '5-addition'])
  })

  it('goes to the section named in the address when the page opens', async () => {
    await setup('/guide?s=7-5-difference-of-squares-equal-distance-from-a-midpoint')
    expect(scrolled).toEqual(['7-5-difference-of-squares-equal-distance-from-a-midpoint'])
  })

  it('ignores a section that does not exist', async () => {
    await setup('/guide?s=nothing-here')
    expect(scrolled).toEqual([])
  })

  it('has a way back to the contents after each chapter, which opens them', async () => {
    const { wrapper } = await setup()
    const back = wrapper.findAll('a').filter((a) => a.text().includes('Contents'))
    expect(back).toHaveLength(GUIDE_CHAPTERS.length)
    wrapper.get('details').element.open = false
    await back[3]?.trigger('click')
    await flushPromises()
    expect(wrapper.get('details').element.open).toBe(true)
    expect(scrolled).toEqual(['contents'])
  })

  it('leaves a click with a modifier key to the browser', async () => {
    const { wrapper, router } = await setup()
    await tocLink(wrapper, 'Addition')?.trigger('click', { ctrlKey: true })
    await flushPromises()
    expect(router.currentRoute.value.query.s).toBeUndefined()
  })

  it('draws diagrams once they are near the screen', async () => {
    const { wrapper } = await setup()
    expect(wrapper.findAll('[data-testid="diagram"]').length).toBeGreaterThan(5)
    expect(wrapper.text()).toContain('Difference of squares')
  })

  it('draws no diagram until it is near the screen', async () => {
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        observe(): void {}
        unobserve(): void {}
        disconnect(): void {}
        takeRecords(): IntersectionObserverEntry[] {
          return []
        }
      },
    )
    const { wrapper } = await setup()
    expect(wrapper.find('[data-testid="diagram"]').exists()).toBe(false)
  })
})
