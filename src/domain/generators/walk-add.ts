import { chain, graph, type NodeSpec, type Walkthrough } from '../flow'
import { fmtDp } from './util'
import { runningChain } from './walk-shared'

/** `a + b` where `near` (one of them) is `k` below `rounded`. */
export function compensateAddWalk(
  a: number,
  b: number,
  near: number,
  rounded: number,
  k: number,
): Walkthrough {
  const other = a === near ? b : a
  const swapped = a === near ? `(${rounded} − ${k}) + ${b}` : `${a} + (${rounded} − ${k})`
  return {
    worked: [`${a} + ${b}`, `= ${swapped}`, `= ${other + rounded} − ${k}`, `= ${a + b}`],
    flow: chain([
      `${a} + ${b}`,
      `round ${near} up to ${rounded} (+${k})`,
      `${other} + ${rounded}`,
      'add',
      `${other + rounded}`,
      `take back the ${k}`,
      `${a + b}`,
    ]),
  }
}

/** `a + b` where `k` moves from `b` to `a` to make `a` round. */
export function transferWalk(a: number, b: number, k: number): Walkthrough {
  return {
    worked: [
      `${a} + ${b}`,
      `= (${a} + ${k}) + (${b} − ${k})`,
      `= ${a + k} + ${b - k}`,
      `= ${a + b}`,
    ],
    flow: chain([
      `${a} + ${b}`,
      `move ${k} from ${b} to ${a}`,
      `${a + k} + ${b - k}`,
      'add',
      `${a + b}`,
    ]),
  }
}

/** Terms grouped into pairs that make `target`, plus the numbers left over. */
export function complementsWalk(
  terms: readonly number[],
  pairs: readonly (readonly [number, number])[],
  rest: readonly number[],
  target: number,
): Walkthrough {
  const restSum = rest.reduce((s, t) => s + t, 0)
  const sum = pairs.length * target + restSum
  const tail = rest.length ? ` + ${rest.join(' + ')}` : ''
  const nodes: NodeSpec[] = [
    ['s', terms.join(' + '), 'start'],
    ...pairs.map(([x, y], i): NodeSpec => [`p${i}`, `${x} + ${y} = ${target}`]),
    ...(rest.length ? [['r', `${rest.join(' + ')} = ${restSum}`] as NodeSpec] : []),
    ['t', `${pairs.length} × ${target}${rest.length ? ` + ${restSum}` : ''} = ${sum}`, 'answer'],
  ]
  const parts = [...pairs.map((_, i) => `p${i}`), ...(rest.length ? ['r'] : [])]
  return {
    worked: [
      terms.join(' + '),
      `= ${pairs.map(([x, y]) => `(${x} + ${y})`).join(' + ')}${tail}`,
      `= ${[...pairs.map(() => target), ...rest].join(' + ')}`,
      `= ${sum}`,
    ],
    flow: graph(
      nodes,
      parts.flatMap((id) => [
        ['s', id],
        [id, 't'],
      ]),
    ),
  }
}

/** Left to right, for sums where no grouping helps. */
export function leftToRightWalk(terms: readonly number[]): Walkthrough {
  const [first = 0, ...rest] = terms
  const sum = terms.reduce((s, t) => s + t, 0)
  return {
    worked: [terms.join(' + '), `= ${sum}`],
    flow: chain(runningChain(first, rest, '+')),
  }
}

/** `a + b` with the decimal point set aside; `a` and `b` are scaled integers. */
export function decimalsAddWalk(a: number, b: number, dp: number): Walkthrough {
  const scale = 10 ** dp
  const text = (n: number) => fmtDp(n, dp)
  return {
    worked: [
      `${text(a)} + ${text(b)}`,
      `= (${a} + ${b}) ÷ ${scale}`,
      `= ${a + b} ÷ ${scale}`,
      `= ${text(a + b)}`,
    ],
    flow: chain([
      `${text(a)} + ${text(b)}`,
      `ignore the point (× ${scale})`,
      `${a} + ${b}`,
      'add',
      `${a + b}`,
      `put the point back (÷ ${scale})`,
      text(a + b),
    ]),
  }
}
