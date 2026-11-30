/**
 * How a node is drawn: where a path starts, a step along it, where it ends, or a shortcut that
 * does not fit this problem.
 */
export type Tone = 'start' | 'step' | 'answer' | 'skip'

export interface FlowNode {
  id: string
  text: string
  tone: Tone
}

export interface FlowEdge {
  from: string
  to: string
  label?: string
  /** A dashed edge leads to a path that is not taken. */
  dashed?: boolean
}

/**
 * A small graph of one problem's method, drawn top to bottom. `lib/flowMermaid.ts` turns it into a
 * Mermaid flowchart.
 */
export interface Flow {
  nodes: FlowNode[]
  edges: FlowEdge[]
}

/** What a problem shows besides its answer: a worked chain and a diagram, both in its own numbers. */
export interface Walkthrough {
  /**
   * The problem rewritten step by step, one line each. The first line is the problem; the others
   * begin with `=` (the same value) or `≈` (an estimate).
   */
  worked: string[]
  flow: Flow
}

/**
 * One path. Even entries are nodes and odd entries label the edge between their neighbours, so the
 * length is odd: `chain(['786', '+ 14', '800', '+ 203', '1003'])`. An empty label draws a plain
 * arrow.
 */
export function chain(steps: readonly string[]): Flow {
  const nodes: FlowNode[] = []
  const edges: FlowEdge[] = []
  for (let i = 0; i < steps.length; i += 2) {
    const id = `n${i / 2}`
    const tone = i === 0 ? 'start' : i === steps.length - 1 ? 'answer' : 'step'
    nodes.push({ id, text: steps[i] ?? '', tone })
    if (i > 0) edges.push({ from: `n${i / 2 - 1}`, to: id, label: steps[i - 1] || undefined })
  }
  return { nodes, edges }
}

export type NodeSpec = readonly [id: string, text: string, tone?: Tone]
export type EdgeSpec = readonly [from: string, to: string, label?: string]

/** A graph with branches and joins, for methods that split a problem and put the parts together. */
export function graph(nodes: readonly NodeSpec[], edges: readonly EdgeSpec[]): Flow {
  return {
    nodes: nodes.map(([id, text, tone = 'step']) => ({ id, text, tone })),
    edges: edges.map(([from, to, label]) => ({ from, to, label })),
  }
}

/** Hangs the tempting shortcut off the start as a dashed dead end, with the reason it fails. */
export function withSkip(flow: Flow, why: string): Flow {
  const start = flow.nodes[0]
  if (!start) return flow
  return {
    ...flow,
    nodes: [...flow.nodes, { id: 'skip', text: why, tone: 'skip' }],
    edges: [
      ...flow.edges,
      { from: start.id, to: 'skip', label: 'tempting shortcut', dashed: true },
    ],
  }
}
