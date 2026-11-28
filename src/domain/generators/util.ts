import { int, type Rng } from '../rng'
import type { Answer } from '../types'

const MINUS = '−'

/** Integer for display: real minus sign. */
export function fmt(n: number): string {
  return n < 0 ? MINUS + String(-n) : String(n)
}

/** A scaled integer shown with `dp` decimals: `fmtDp(37, 1)` is `3.7`. No float arithmetic. */
export function fmtDp(scaled: number, dp: number): string {
  const sign = scaled < 0 ? MINUS : ''
  const text = String(Math.abs(scaled)).padStart(dp + 1, '0')
  return dp === 0 ? sign + text : `${sign}${text.slice(0, -dp)}.${text.slice(-dp)}`
}

/** Random integer with exactly `d` digits. */
export function digits(rng: Rng, d: number): number {
  return int(rng, 10 ** (d - 1), 10 ** d - 1)
}

/** Exact number answer; `value` is a scaled integer divided once by `10 ** dp`. */
export function exact(scaled: number, dp = 0): Answer {
  return {
    kind: 'number',
    value: dp === 0 ? scaled : scaled / 10 ** dp,
    precision: dp,
    mode: 'exact',
  }
}

/** Non-zero place-value parts, largest first: `3407` gives `[3000, 400, 7]`. */
export function chunks(n: number): number[] {
  const out: number[] = []
  const len = String(n).length
  for (let i = 0; i < len; i++) {
    const unit = 10 ** (len - 1 - i)
    const part = Math.floor(n / unit) % 10
    if (part !== 0) out.push(part * unit)
  }
  return out
}

/** "a + c1 = x, x + c2 = y" for adding (or subtracting) each chunk in turn. */
export function runningSteps(start: number, parts: number[], op: '+' | '-'): string {
  const sign = op === '+' ? '+' : MINUS
  let cur = start
  return parts
    .map((part) => {
      const next = op === '+' ? cur + part : cur - part
      const text = `${fmt(cur)} ${sign} ${part} = ${fmt(next)}`
      cur = next
      return text
    })
    .join(', ')
}

/** Place-value fallback for `a + b` (also the decoy explanation of several add techniques). */
export function placeValueAddSteps(a: number, b: number): string[] {
  const parts = chunks(b)
  return [
    `Split ${b} by place value: ${parts.join(' + ')}.`,
    `Add the parts from the largest: ${runningSteps(a, parts, '+')}.`,
  ]
}

/** Random `d`-digit integer whose last digit is not zero. */
export function plainInt(rng: Rng, d: number): number {
  return Math.floor(digits(rng, d) / 10) * 10 + int(rng, 1, 9)
}

/** Drop trailing zeros of a scaled integer: `strip(2940, 2)` is `{ scaled: 294, dp: 1 }`. */
export function strip(scaled: number, dp: number): { scaled: number; dp: number } {
  let s = scaled
  let d = dp
  while (d > 0 && s % 10 === 0) {
    s /= 10
    d--
  }
  return { scaled: s, dp: d }
}

/** Display text of a scaled integer without trailing zeros: `shown(2940, 2)` is `29.4`. */
export function shown(scaled: number, dp: number): string {
  const r = strip(scaled, dp)
  return fmtDp(r.scaled, r.dp)
}

/** Exact answer from a scaled integer, keeping only the decimals actually needed. */
export function exactStripped(scaled: number, dp: number): Answer {
  const r = strip(scaled, dp)
  return exact(r.scaled, r.dp)
}

/** Distributive fallback for `a × b`: split one factor by place value (also the decoy explanation). */
export function partialProductSteps(a: number, b: number): string[] {
  const [x, y] = chunks(a).length < 2 && chunks(b).length >= 2 ? [b, a] : [a, b]
  const parts = chunks(x)
  return [
    `Split ${x} by place value: ${parts.join(' + ')}.`,
    `Multiply each part by ${y}: ${parts.map((p) => `${p} × ${y} = ${p * y}`).join(', ')}.`,
    `Add: ${parts.map((p) => p * y).join(' + ')} = ${a * b}.`,
  ]
}
