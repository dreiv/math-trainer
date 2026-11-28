import { chance, int, pick, type Rng } from '../rng'
import type { Level } from '../techniques'
import type { Generator } from './types'
import { exactStripped, shown, strip } from './util'

const MINUS = '−'
const MAX_TRIES = 10

const PERCENTS: Record<Level, readonly number[]> = {
  1: [10, 20, 25, 50],
  2: [5, 15, 30, 40, 75],
  3: [12.5, 35, 45],
  4: [12.5, 35, 45],
  5: [12.5, 35, 45],
}
const CHANGE_PERCENTS: Record<Level, readonly number[]> = {
  1: [10, 15, 20, 25],
  2: [10, 15, 20, 25],
  3: [10, 15, 20, 25],
  4: [5, 12.5, 15, 35],
  5: [5, 12.5, 15, 35],
}
/** `[min, max]` of the amount in tens. */
const AMOUNT: Record<Level, readonly [number, number]> = {
  1: [2, 50],
  2: [5, 100],
  3: [5, 200],
  4: [5, 200],
  5: [5, 300],
}

/** A percentage built from parts, in tenths of a percent (100 = 10 %). */
const PLAN: Record<number, readonly number[]> = {
  5: [50],
  10: [100],
  12.5: [125],
  15: [100, 50],
  20: [100, 100],
  25: [250],
  30: [100, 100, 100],
  35: [100, 100, 100, 50],
  40: [100, 100, 100, 100],
  45: [100, 100, 100, 100, 50],
  50: [500],
  75: [500, 250],
}
const HOW: Record<number, string> = {
  50: 'half of 10%',
  100: 'a tenth: move the point',
  125: 'an eighth: halve three times',
  250: 'a quarter: halve twice',
  500: 'a half',
}

const label = (tenths: number) => `${tenths / 10}%`

/** Steps for `p % of amount`; a value is `amount * tenths` in thousandths. */
function percentSteps(amount: number, p: number): string[] {
  const parts = PLAN[p]
  if (!parts) throw new Error(`no plan for ${p}%`)
  const groups = new Map<number, number>()
  for (const t of parts) groups.set(t, (groups.get(t) ?? 0) + 1)
  const lines = [...groups].map(([t, count]) =>
    count === 1
      ? `${label(t)} = ${shown(amount * t, 3)}`
      : `${count} × ${label(t)} = ${count} × ${shown(amount * t, 3)} = ${shown(count * amount * t, 3)}`,
  )
  return [
    groups.size === 1 && label(parts[0] ?? 0) === `${p}%`
      ? `${p}% is ${HOW[parts[0] ?? 0]}.`
      : `Build ${p}% from ${[...groups.keys()].map((t) => `${label(t)} (${HOW[t]})`).join(' and ')}.`,
    `${lines.join('; ')}.`,
    ...(groups.size > 1 ? [`Total: ${shown(amount * Math.round(p * 10), 3)}.`] : []),
  ]
}

/** Random multiple of 10 whose result has at most 2 decimals (retries, then a safe fallback). */
function pickAmount(rng: Rng, level: Level, tenths: number): number {
  const [lo, hi] = AMOUNT[level]
  for (let i = 0; i < MAX_TRIES; i++) {
    const amount = 10 * int(rng, lo, hi)
    if (strip(amount * tenths, 3).dp <= 2) return amount
  }
  return 40 * int(rng, 1, 20)
}

export const pctOf: Generator = ({ rng, level }) => {
  const p = pick(rng, PERCENTS[level])
  const tenths = Math.round(p * 10)
  const amount = pickAmount(rng, level, tenths)
  return {
    prompt: `${p}% of ${amount}`,
    expr: `${amount}*${p}/100`,
    answer: exactStripped(amount * tenths, 3),
    explanation: percentSteps(amount, p),
    shortcutFits: true,
  }
}

export const pctChange: Generator = ({ rng, level }) => {
  const p = pick(rng, CHANGE_PERCENTS[level])
  const tenths = Math.round(p * 10)
  const amount = pickAmount(rng, level, tenths)
  const up = chance(rng, 0.5)
  const result = up ? amount * 1000 + amount * tenths : amount * 1000 - amount * tenths
  return {
    prompt: `${amount} ${up ? 'increased' : 'decreased'} by ${p}%`,
    expr: `${amount}*(100${up ? '+' : '-'}${p})/100`,
    answer: exactStripped(result, 3),
    explanation: [
      ...percentSteps(amount, p),
      `${amount} ${up ? '+' : MINUS} ${shown(amount * tenths, 3)} = ${shown(result, 3)}.`,
    ],
    shortcutFits: true,
  }
}
