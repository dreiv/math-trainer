import { chain, graph, withSkip, type Walkthrough } from '../flow'

const MINUS = '−'

/** `a × b` with `a` and `b` `d` either side of `m`. */
export function midpointWalk(a: number, b: number, m: number, d: number): Walkthrough {
  return {
    worked: [
      `${a} × ${b}`,
      `= (${m} ${MINUS} ${d}) × (${m} + ${d})`,
      `= ${m}² ${MINUS} ${d}²`,
      `= ${m * m} ${MINUS} ${d * d}`,
      `= ${a * b}`,
    ],
    flow: chain([
      `${a} × ${b}`,
      `${d} either side of ${m}`,
      `${m}² ${MINUS} ${d}²`,
      'square both',
      `${m * m} ${MINUS} ${d * d}`,
      'subtract',
      `${a * b}`,
    ]),
  }
}

/** `n²` for `n = base ± d` with a small `d`. */
export function squareNearBaseWalk(n: number, base: number, d: number): Walkthrough {
  const op = n > base ? '+' : MINUS
  const [sq, cross] = [base * base, 2 * base * d]
  return {
    worked: [
      `${n}²`,
      `= (${base} ${op} ${d})²`,
      `= ${base}² ${op} 2 × ${base} × ${d} + ${d}²`,
      `= ${sq} ${op} ${cross} + ${d * d}`,
      `= ${n * n}`,
    ],
    flow: graph(
      [
        ['s', `${n}²\n${n} = ${base} ${op} ${d}`, 'start'],
        ['a', `${base}² = ${sq}`],
        ['b', `2 × ${base} × ${d} = ${cross}`],
        ['c', `${d}² = ${d * d}`],
        ['t', `${sq} ${op} ${cross} + ${d * d} = ${n * n}`, 'answer'],
      ],
      [
        ['s', 'a'],
        ['s', 'b'],
        ['s', 'c'],
        ['a', 't'],
        ['b', 't', op],
        ['c', 't', '+'],
      ],
    ),
  }
}

/** `a × b` for two numbers near `base`, both on the same side and `x`, `y` away from it. */
export function nearBaseWalk(
  [p, q]: readonly [number, number],
  base: number,
  [x, y]: readonly [number, number],
  carries: boolean,
): Walkthrough {
  const sign = p > base ? 1 : -1
  const s = sign === 1 ? '+' : MINUS
  const [a, b] = [base + sign * x, base + sign * y]
  const cross = a + sign * y
  const flow = graph(
    [
      ['s', `${p} × ${q}`, 'start'],
      ['a', `${a} = ${base} ${s} ${x}`],
      ['b', `${b} = ${base} ${s} ${y}`],
      ['c', `cross-sum ${a} ${s} ${y} = ${cross}\n${cross} × ${base} = ${cross * base}`],
      ['d', `offsets ${x} × ${y} = ${x * y}`],
      ['t', `${cross * base} + ${x * y} = ${a * b}`, 'answer'],
    ],
    [
      ['s', 'a'],
      ['s', 'b'],
      ['a', 'c'],
      ['b', 'c'],
      ['a', 'd'],
      ['b', 'd'],
      ['c', 't'],
      ['d', 't', carries ? 'carries' : undefined],
    ],
  )
  const zeros = String(base).length - 1
  return {
    worked: [
      `${p} × ${q}`,
      `= (${base} ${s} ${x}) × (${base} ${s} ${y})`,
      `= ${base} × ${cross} + ${x} × ${y}`,
      `= ${cross * base} + ${x * y}`,
      `= ${a * b}`,
    ],
    flow: carries ? withSkip(flow, `${x * y} has more than ${zeros} digits, so it carries`) : flow,
  }
}
