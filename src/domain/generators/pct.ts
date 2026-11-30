import { chance, int, pick, type Rng } from '../rng'
import type { Level } from '../techniques'
import type { Generator } from './types'
import { percentSteps, percentWalk } from './pct-plan'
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
    walkthrough: percentWalk(amount, p, null),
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
    walkthrough: percentWalk(amount, p, up),
    shortcutFits: true,
  }
}
