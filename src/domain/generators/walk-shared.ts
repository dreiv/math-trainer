import { chain, graph, withSkip, type NodeSpec, type Walkthrough } from '../flow'
import { chunks, fmt } from './util'

const MINUS = '−'

/** The same walkthrough with the tempting shortcut drawn as a dead end, for the decoy problems. */
export function skipped(walk: Walkthrough, why: string): Walkthrough {
  return { worked: walk.worked, flow: withSkip(walk.flow, why) }
}

/** Chain entries for running totals: `start`, then each part added or taken off in turn. */
export function runningChain(start: number, parts: readonly number[], op: '+' | '−'): string[] {
  const steps = [fmt(start)]
  let cur = start
  for (const part of parts) {
    cur = op === '+' ? cur + part : cur - part
    steps.push(`${op} ${part}`, fmt(cur))
  }
  return steps
}

/** Place-value fallback for `a + b`. */
export function placeValueAddWalk(a: number, b: number): Walkthrough {
  const parts = chunks(b)
  return {
    worked: [`${a} + ${b}`, `= ${[a, ...parts].join(' + ')}`, `= ${a + b}`],
    flow: chain(runningChain(a, parts, '+')),
  }
}

/** Left-to-right fallback for `a − b`. */
export function sequentialWalk(a: number, b: number): Walkthrough {
  const parts = chunks(b)
  return {
    worked: [`${a} ${MINUS} ${b}`, `= ${[a, ...parts].join(` ${MINUS} `)}`, `= ${fmt(a - b)}`],
    flow: chain(runningChain(a, parts, MINUS)),
  }
}

/** Distributive fallback for `a × b`: split one factor, multiply each part, add. */
export function partialProductWalk(a: number, b: number): Walkthrough {
  const [x, y] = chunks(a).length < 2 && chunks(b).length >= 2 ? [b, a] : [a, b]
  const parts = chunks(x)
  const times = parts.map((p) => `${p} × ${y}`)
  const sum = parts.map((p) => p * y).join(' + ')
  const nodes: NodeSpec[] = [
    ['s', `${a} × ${b}\n${x} = ${parts.join(' + ')}`, 'start'],
    ...parts.map((p, i): NodeSpec => [`p${i}`, `${times[i] ?? ''} = ${p * y}`]),
    ['t', `${sum} = ${a * b}`, 'answer'],
  ]
  return {
    worked: [
      `${a} × ${b}`,
      `= (${parts.join(' + ')}) × ${y}`,
      `= ${times.join(' + ')}`,
      `= ${sum}`,
      `= ${a * b}`,
    ],
    flow: graph(
      nodes,
      parts.flatMap((_, i) => [
        ['s', `p${i}`],
        [`p${i}`, 't'],
      ]),
    ),
  }
}

/** Walk for `value ÷ d` when the quotient is found by asking "what times d?". */
export function missingFactorWalk(p: number, d: number, q: number): Walkthrough {
  const q0 = q >= 10 ? Math.floor(q / 10) * 10 : 5 // the same anchor as `missingFactorSteps`
  const rest = q - q0
  if (q < 6 || rest === 0) {
    return {
      worked: [`${p} ÷ ${d}`, `= ${q}`],
      flow: chain([`${p} ÷ ${d}`, `what × ${d} = ${p}?`, `${q} × ${d} = ${p}`, 'so', `${q}`]),
    }
  }
  return {
    worked: [`${p} ÷ ${d}`, `= (${q0 * d} + ${rest * d}) ÷ ${d}`, `= ${q0} + ${rest}`, `= ${q}`],
    flow: chain([
      `${p} ÷ ${d}`,
      `start near the answer`,
      `${q0} × ${d} = ${q0 * d}`,
      `${p} − ${q0 * d} = ${rest * d}`,
      `${rest} × ${d} = ${rest * d}`,
      `add ${q0} + ${rest}`,
      `${q}`,
    ]),
  }
}
