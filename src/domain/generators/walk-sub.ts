import { chain, type Walkthrough } from '../flow'
import { fmt } from './util'

const MINUS = '−'

/** `a − b` as the gap counted up from `b`, in the biggest round step that fits. */
export function gapCountWalk(a: number, b: number): Walkthrough {
  const gap = a - b
  for (const p of [1000, 100, 10]) {
    const round = (Math.floor(b / p) + 1) * p
    if (round >= a) continue
    const [up, rest] = [round - b, a - round]
    return {
      worked: [
        `${a} ${MINUS} ${b}`,
        `= (${round} ${MINUS} ${b}) + (${a} ${MINUS} ${round})`,
        `= ${up} + ${rest}`,
        `= ${gap}`,
      ],
      flow: chain([
        `${b}`,
        `+ ${up}`,
        `${round}`,
        `+ ${rest}`,
        `${a}`,
        `add the jumps: ${up} + ${rest}`,
        `${gap}`,
      ]),
    }
  }
  return {
    worked: [`${a} ${MINUS} ${b}`, `= ${gap}`],
    flow: chain([`${b}`, `+ ${gap}`, `${a}`, 'the gap', `${gap}`]),
  }
}

/** `a − b` where `b` is `k` below `rounded`. */
export function compensateSubWalk(a: number, b: number, k: number, rounded: number): Walkthrough {
  return {
    worked: [
      `${a} ${MINUS} ${b}`,
      `= ${a} ${MINUS} (${rounded} ${MINUS} ${k})`,
      `= ${a} ${MINUS} ${rounded} + ${k}`,
      `= ${a - rounded} + ${k}`,
      `= ${a - b}`,
    ],
    flow: chain([
      `${a} ${MINUS} ${b}`,
      `round ${b} up to ${rounded} (${k} too many)`,
      `${a} ${MINUS} ${rounded}`,
      'subtract',
      `${a - rounded}`,
      `give back the ${k}`,
      `${a - b}`,
    ]),
  }
}

/** `a − b` where adding `k` to both makes `b` round. */
export function equalAdjustWalk(a: number, b: number, k: number, rounded: number): Walkthrough {
  return {
    worked: [
      `${a} ${MINUS} ${b}`,
      `= (${a} + ${k}) ${MINUS} (${b} + ${k})`,
      `= ${a + k} ${MINUS} ${rounded}`,
      `= ${a - b}`,
    ],
    flow: chain([
      `${a} ${MINUS} ${b}`,
      `add ${k} to both numbers`,
      `${a + k} ${MINUS} ${rounded}`,
      'subtract',
      `${a - b}`,
    ]),
  }
}

/** `a − b` with `a` smaller than `b`. */
export function negativeWalk(a: number, b: number): Walkthrough {
  return {
    worked: [`${a} ${MINUS} ${b}`, `= ${MINUS}(${b} ${MINUS} ${a})`, `= ${fmt(a - b)}`],
    flow: chain([
      `${a} ${MINUS} ${b}`,
      'negative result: swap the order',
      `${b} ${MINUS} ${a}`,
      'subtract',
      `${b - a}`,
      'attach the minus sign',
      fmt(a - b),
    ]),
  }
}
