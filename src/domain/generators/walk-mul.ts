import { chain, graph, type Walkthrough } from '../flow'

const MINUS = '−'

/** Multiply by 10, 100 or 1000 first, then undo the difference. */
function convenientPlan(n: number, m: number): { f: number; tail: string; edge: string } {
  switch (m) {
    case 5:
      return { f: 10, tail: '÷ 2', edge: 'halve it' }
    case 9:
      return { f: 10, tail: `${MINUS} ${n}`, edge: `take off one ${n}` }
    case 11:
      return { f: 10, tail: `+ ${n}`, edge: `add one ${n}` }
    case 25:
      return { f: 100, tail: '÷ 4', edge: 'take a quarter' }
    case 99:
      return { f: 100, tail: `${MINUS} ${n}`, edge: `take off one ${n}` }
    default:
      return { f: 1000, tail: '÷ 8', edge: 'take an eighth' }
  }
}

/** `n × m` for a friendly multiplier `m` (5, 9, 11, 25, 99, 125). */
export function convenientWalk(n: number, m: number): Walkthrough {
  const { f, tail, edge } = convenientPlan(n, m)
  return {
    worked: [`${n} × ${m}`, `= ${n} × ${f} ${tail}`, `= ${n * f} ${tail}`, `= ${n * m}`],
    flow: chain([`${n} × ${m}`, `× ${f} first`, `${n * f}`, edge, `${n * m}`]),
  }
}

/** `n × m` where `m` is `d` away from `round`. */
export function nearRoundWalk(n: number, m: number, round: number, d: number): Walkthrough {
  const op = m > round ? '+' : MINUS
  return {
    worked: [
      `${n} × ${m}`,
      `= ${n} × (${round} ${op} ${d})`,
      `= ${n} × ${round} ${op} ${n} × ${d}`,
      `= ${n * round} ${op} ${n * d}`,
      `= ${n * m}`,
    ],
    flow: graph(
      [
        ['s', `${n} × ${m}\n${m} = ${round} ${op} ${d}`, 'start'],
        ['a', `${n} × ${round} = ${n * round}`],
        ['b', `${n} × ${d} = ${n * d}`],
        ['t', `${n * round} ${op} ${n * d} = ${n * m}`, 'answer'],
      ],
      [
        ['s', 'a'],
        ['s', 'b'],
        ['a', 't'],
        ['b', 't', op],
      ],
    ),
  }
}

/** `a × b` by halving one factor and doubling the other (twice for a quarter). */
export function doubleHalveWalk(a: number, b: number, f: number): Walkthrough {
  return {
    worked: [
      `${a} × ${b}`,
      `= (${a} ÷ ${f}) × (${b} × ${f})`,
      `= ${a / f} × ${b * f}`,
      `= ${a * b}`,
    ],
    flow: chain([
      `${a} × ${b}`,
      f === 2 ? 'halve one, double the other' : 'halve twice, double twice',
      `${a / f} × ${b * f}`,
      'multiply',
      `${a * b}`,
    ]),
  }
}

/** `x²` for `x = 10n + 5`. */
export function endsIn5Walk(x: number, n: number): Walkthrough {
  return {
    worked: [
      `${x}²`,
      `= (${n} × 10 + 5)²`,
      `= 100 × ${n} × ${n + 1} + 25`,
      `= ${100 * n * (n + 1)} + 25`,
      `= ${x * x}`,
    ],
    flow: chain([
      `${x}²`,
      `${x} = ${n} × 10 + 5`,
      `${n} × ${n + 1} = ${n * (n + 1)}`,
      'append 25',
      `${x * x}`,
    ]),
  }
}
