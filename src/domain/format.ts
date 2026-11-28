import type { Answer } from './types'

const MINUS = '\u2212'

/** Fixed decimals with a real minus sign. Never returns a negative zero. */
export function formatNumber(value: number, precision: number): string {
  const fixed = value.toFixed(precision)
  if (/^-0(\.0+)?$/.test(fixed)) return fixed.slice(1)
  return fixed.startsWith('-') ? MINUS + fixed.slice(1) : fixed
}

/** Display text of an answer. A radical drops a coefficient or radicand of 1: `√73`, `9`. */
export function formatAnswer(answer: Answer): string {
  if (answer.kind === 'number') return formatNumber(answer.value, answer.precision)
  if (answer.radicand === 1) return String(answer.coeff)
  return `${answer.coeff === 1 ? '' : answer.coeff}√${answer.radicand}`
}

/** Under a minute: "12.3 s". Otherwise minutes and seconds: "1:05". */
export function formatMs(ms: number): string {
  const safe = Math.max(0, ms)
  const tenths = Math.round(safe / 100)
  if (tenths < 600) return `${(tenths / 10).toFixed(1)} s`
  const totalSeconds = Math.round(safe / 1000)
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = String(totalSeconds % 60).padStart(2, '0')
  return `${minutes}:${seconds}`
}

/** Running clock: "00:07.3" (minutes, seconds, tenths). */
export function formatClock(ms: number): string {
  const tenths = Math.floor(Math.max(0, ms) / 100)
  const minutes = String(Math.floor(tenths / 600)).padStart(2, '0')
  const seconds = String(Math.floor((tenths % 600) / 10)).padStart(2, '0')
  return `${minutes}:${seconds}.${tenths % 10}`
}
