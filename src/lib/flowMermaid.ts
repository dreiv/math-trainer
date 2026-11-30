import type { Flow, FlowEdge } from '@/domain/flow'

/** Inside a quoted Mermaid label, these characters are entities, and a line break is `<br/>`. */
function label(text: string): string {
  return text
    .replaceAll('"', '#quot;')
    .replaceAll('<', '#lt;')
    .replaceAll('>', '#gt;')
    .replaceAll('\n', '<br/>')
}

// Past this length an operation gets a line to itself, so that Mermaid does not wrap the result.
const SHORT_OPERATION = 12

// Tighter than Mermaid's defaults, so a flow is no wider or taller than it needs to be. This is
// set in the diagram itself because the guide's diagrams share the page-wide settings.
const LAYOUT = [
  '---',
  'config:',
  '  flowchart:',
  '    padding: 8',
  '    nodeSpacing: 24',
  '    rankSpacing: 28',
  '---',
]

/**
 * Mermaid source for a problem's flow, drawn top to bottom. Each node carries its tone as a CSS
 * class (`start`, `step`, `answer`, `skip`), which `mermaid-theme.ts` styles; a dashed edge draws a
 * path that is not taken.
 *
 * The operation on an arrow is written into the box the arrow leads to: "+ 14 → 800". Mermaid gives
 * every labelled arrow a layer of its own, which doubles the height of a chain and leaves the
 * boxes too far apart to read as one path. A label stays on its arrow where several arrows meet in
 * one box (the box could only carry one of them), and on a dashed arrow.
 */
export function flowToMermaid(flow: Flow): string {
  const arrivals = new Map<string, number>()
  for (const edge of flow.edges) arrivals.set(edge.to, (arrivals.get(edge.to) ?? 0) + 1)

  const operations = new Map<string, string>() // node id -> the operation that leads to it
  const onBox = new Set<FlowEdge>() // the arrows whose label moved into a box
  for (const edge of flow.edges) {
    if (edge.label && !edge.dashed && arrivals.get(edge.to) === 1) {
      operations.set(edge.to, edge.label)
      onBox.add(edge)
    }
  }

  const lines = [...LAYOUT, 'flowchart TD']
  for (const node of flow.nodes) {
    const operation = operations.get(node.id)
    const join = operation && operation.length > SHORT_OPERATION ? '\n→ ' : ' → '
    const text = operation ? `${operation}${join}${node.text}` : node.text
    lines.push(`  ${node.id}["${label(text)}"]:::${node.tone}`)
  }
  for (const edge of flow.edges) {
    const arrow = edge.dashed ? '-.->' : '-->'
    const text = edge.label && !onBox.has(edge) ? `|"${label(edge.label)}"|` : ''
    lines.push(`  ${edge.from} ${arrow}${text} ${edge.to}`)
  }
  return lines.join('\n')
}
