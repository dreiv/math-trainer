import { describe, expect, it } from 'vitest'
import { diagramConfig } from './mermaid-theme'

describe('diagramConfig', () => {
  it.each([false, true])('has no fill, shadow or gradient (dark: %s)', (dark) => {
    const config = diagramConfig(dark)
    expect(config.look).toBe('classic')
    expect(config.themeCSS).toContain('fill: none !important')
    expect(config.themeCSS).toContain('filter: none !important')
  })

  it('puts the page background behind edge labels, so they interrupt the line cleanly', () => {
    expect(diagramConfig(false).themeVariables?.edgeLabelBackground).toBe('#ffffff')
    expect(diagramConfig(true).themeVariables?.edgeLabelBackground).toBe('#020617')
  })

  it('uses light text on the dark page and dark text on the light page', () => {
    expect(diagramConfig(false).themeVariables?.textColor).toBe('#0f172a')
    expect(diagramConfig(true).themeVariables?.textColor).toBe('#f1f5f9')
  })
})

describe('diagramConfig tones', () => {
  it.each([false, true])('styles the answer and the skipped shortcut (dark: %s)', (dark) => {
    const css = diagramConfig(dark).themeCSS ?? ''
    expect(css).toContain('.node.answer rect')
    expect(css).toContain('.node.skip rect')
    expect(css).toContain('stroke-dasharray')
  })
})
