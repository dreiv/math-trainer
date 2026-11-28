import { diagramConfig } from './mermaid-theme'

let nextId = 0

/**
 * Draws Mermaid source as an SVG string. Mermaid is large, so it is imported on first use and ends
 * up in its own chunk. The strict security level makes Mermaid sanitize what it returns.
 */
export async function renderDiagram(source: string, dark: boolean): Promise<string> {
  const { default: mermaid } = await import('mermaid')
  mermaid.initialize(diagramConfig(dark))
  nextId += 1
  const { svg } = await mermaid.render(`mermaid-diagram-${nextId}`, source)
  return svg
}
