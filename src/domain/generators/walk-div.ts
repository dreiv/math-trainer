import { chain, type Walkthrough } from '../flow'
import { shown } from './util'

const MINUS = '−'

/** `p ÷ (f1 × f2)` as two smaller divisions. */
export function factorDivisorWalk(p: number, f1: number, f2: number, q: number): Walkthrough {
  const d = f1 * f2
  return {
    worked: [`${p} ÷ ${d}`, `= ${p} ÷ ${f1} ÷ ${f2}`, `= ${p / f1} ÷ ${f2}`, `= ${q}`],
    flow: chain([
      `${p} ÷ ${d}`,
      `${d} = ${f1} × ${f2}: divide by ${f1}`,
      `${p / f1}`,
      `divide by ${f2}`,
      `${q}`,
    ]),
  }
}

/** The remainder of `p ÷ d`, found by taking multiples of `d` away. */
export function remainderWalk(p: number, d: number): Walkthrough {
  const q = Math.floor(p / d)
  const r = p - q * d
  const q0 = Math.floor(q / 10) * 10
  const prompt = `Remainder of ${p} ÷ ${d}`
  if (q0 === 0) {
    return {
      worked: [prompt, `= ${p} ${MINUS} ${q} × ${d}`, `= ${p} ${MINUS} ${q * d}`, `= ${r}`],
      flow: chain([
        `${p} ÷ ${d}`,
        `${q} × ${d} = ${q * d} is the biggest multiple that fits`,
        `${p} ${MINUS} ${q * d} = ${r}`,
      ]),
    }
  }
  const [left, more] = [p - q0 * d, q - q0]
  return {
    worked: [
      prompt,
      `= ${p} ${MINUS} ${q} × ${d}`,
      `= ${p} ${MINUS} ${q0 * d} ${MINUS} ${more * d}`,
      `= ${left} ${MINUS} ${more * d}`,
      `= ${r}`,
    ],
    flow: chain([
      `${p} ÷ ${d}`,
      `take away ${q0} × ${d} = ${q0 * d}`,
      `${left} left`,
      `${d} fits ${more} more ${more === 1 ? 'time' : 'times'} (${more * d})`,
      `${left} ${MINUS} ${more * d} = ${r}`,
    ]),
  }
}

/** `n ÷ d` with both sides scaled so the divisor becomes a power of 10. */
export function scaleRatioWalk(n: number, d: number, mult: number, k: number): Walkthrough {
  const text = shown(n * mult, k)
  return {
    worked: [
      `${n} ÷ ${d}`,
      `= (${n} × ${mult}) ÷ (${d} × ${mult})`,
      `= ${n * mult} ÷ ${10 ** k}`,
      `= ${text}`,
    ],
    flow: chain([
      `${n} ÷ ${d}`,
      `× ${mult} on both sides`,
      `${n * mult} ÷ ${10 ** k}`,
      `move the point ${k} ${k === 1 ? 'place' : 'places'}`,
      text,
    ]),
  }
}

/** Decimal division turned into whole numbers; `a` and `b` are the displayed decimals. */
export function decimalScaleWalk(
  a: string,
  b: string,
  p: number,
  d: number,
  s: number,
): Walkthrough {
  const q = p / d
  return {
    worked: [`${a} ÷ ${b}`, `= ${p} ÷ ${d}`, `= ${q}`],
    flow: chain([`${a} ÷ ${b}`, `× ${10 ** s} on both numbers`, `${p} ÷ ${d}`, 'divide', `${q}`]),
  }
}

/** Estimate of `n ÷ d` from the friendly anchor `c`, with `d` a little above or below it. */
export function approxWalk(
  n: number,
  d: number,
  c: number,
  value: number,
  adjust: string,
): Walkthrough {
  const [m, above, gap] = [n / c, d > c, Math.abs(d - c)]
  return {
    worked: [`${n} ÷ ${d}`, `≈ ${n} ÷ ${c}`, `= ${m}`, `≈ ${value.toFixed(1)}`],
    flow: chain([
      `${n} ÷ ${d}`,
      `${d} is ${gap} ${above ? 'above' : 'below'} ${c}: use ${c}`,
      `${n} ÷ ${c} = ${m}`,
      `adjust by about ${adjust}: slightly ${above ? 'smaller' : 'larger'}`,
      `≈ ${value.toFixed(1)}`,
    ]),
  }
}
