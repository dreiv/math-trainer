import { int } from '../rng'
import type { Level } from '../techniques'
import type { Generator } from './types'
import { chunks, digits, exact, fmt, runningSteps } from './util'
import { skipped, sequentialWalk } from './walk-shared'
import { compensateSubWalk, equalAdjustWalk, gapCountWalk, negativeWalk } from './walk-sub'

const MINUS = '−'
const minus = (a: number, b: number) => ({ prompt: `${a} ${MINUS} ${b}`, expr: `${a}-${b}` })

const GAP_DIGITS: Record<Level, number> = { 1: 2, 2: 3, 3: 4, 4: 4, 5: 5 }
const COMPENSATE_BASE: Record<Level, number> = { 1: 10, 2: 100, 3: 100, 4: 1000, 5: 1000 }
const SEQUENTIAL_DIGITS: Record<Level, number> = { 1: 3, 2: 3, 3: 4, 4: 4, 5: 4 }
const NEGATIVE_DIGITS: Record<Level, number> = { 1: 2, 2: 2, 3: 2, 4: 3, 5: 4 }

/** Fallback method for `a − b`: take the parts of `b` from `a`, largest first. */
function sequentialSteps(a: number, b: number): string[] {
  const parts = chunks(b)
  return [
    `Split ${b} by place value: ${parts.join(' + ')}.`,
    `Subtract the parts from the largest: ${runningSteps(a, parts, '-')}.`,
  ]
}

/** Count up from `b` to `a` in the biggest round step that fits, then the rest. */
function countUpSteps(a: number, b: number): string[] {
  const gap = a - b
  for (const p of [1000, 100, 10]) {
    const round = (Math.floor(b / p) + 1) * p
    if (round >= a) continue
    return [
      `Count up from ${b} to ${round}: ${round - b}.`,
      `Then from ${round} to ${a}: ${a - round}.`,
      `${round - b} + ${a - round} = ${gap}.`,
    ]
  }
  return [`Count up from ${b} to ${a}.`, `The gap is ${gap}.`]
}

export const subGapCount: Generator = ({ rng, level, decoy }) => {
  const d = GAP_DIGITS[level]
  const gap = decoy ? int(rng, 200, 400) : int(rng, 4, 24)
  const b = int(rng, 10 ** (d - 1), 10 ** d - 1 - gap)
  const a = b + gap
  const why = `A gap of ${gap} is too big to count up comfortably.`
  return {
    ...minus(a, b),
    answer: exact(gap),
    explanation: decoy ? [why, ...sequentialSteps(a, b)] : countUpSteps(a, b),
    walkthrough: decoy ? skipped(sequentialWalk(a, b), why) : gapCountWalk(a, b),
    shortcutFits: !decoy,
  }
}

export const subRoundCompensate: Generator = ({ rng, level, decoy }) => {
  const base = COMPENSATE_BASE[level]
  const k = decoy ? int(rng, 4, 6) : int(rng, 1, 3)
  const rounded = int(rng, 2, 8) * base
  const b = rounded - k
  const a = int(rng, rounded + 2, 10 * base - 1)
  const why = `${b} is ${k} below ${rounded}: the correction is awkward to carry.`
  return {
    ...minus(a, b),
    answer: exact(a - b),
    explanation: decoy
      ? [why, ...sequentialSteps(a, b)]
      : [
          `Round ${b} up to ${rounded} (${k} too many).`,
          `${a} ${MINUS} ${rounded} = ${a - rounded}.`,
          `Give back the ${k}: ${a - rounded} + ${k} = ${a - b}.`,
        ],
    walkthrough: decoy ? skipped(sequentialWalk(a, b), why) : compensateSubWalk(a, b, k, rounded),
    shortcutFits: !decoy,
  }
}

export const subEqualAdjust: Generator = ({ rng, level }) => {
  const base = level === 1 || level === 2 ? 100 : 1000
  const k = int(rng, 2, base === 100 ? 12 : 15)
  const rounded = int(rng, 2, 8) * base
  const b = rounded - k
  const a = int(rng, rounded + 20, 10 * base - 1)
  return {
    ...minus(a, b),
    answer: exact(a - b),
    explanation: [
      `Add ${k} to both numbers: ${a} becomes ${a + k} and ${b} becomes ${rounded}.`,
      `${a + k} ${MINUS} ${rounded} = ${a - b}.`,
      `The difference does not change: ${a - b}.`,
    ],
    walkthrough: equalAdjustWalk(a, b, k, rounded),
    shortcutFits: true,
  }
}

export const subSequential: Generator = ({ rng, level }) => {
  const d = SEQUENTIAL_DIGITS[level]
  let a = digits(rng, d)
  let b = digits(rng, d)
  while (a === b) b = digits(rng, d)
  if (a < b) [a, b] = [b, a]
  return {
    ...minus(a, b),
    answer: exact(a - b),
    explanation: sequentialSteps(a, b),
    walkthrough: sequentialWalk(a, b),
    shortcutFits: true,
  }
}

export const subNegative: Generator = ({ rng, level }) => {
  const d = NEGATIVE_DIGITS[level]
  let a = digits(rng, d)
  let b = digits(rng, d)
  while (a === b) b = digits(rng, d)
  if (a > b) [a, b] = [b, a]
  return {
    ...minus(a, b),
    answer: exact(a - b),
    explanation: [
      `The result is negative: reverse the order, ${b} ${MINUS} ${a}.`,
      `${b} ${MINUS} ${a} = ${b - a}.`,
      `Attach the sign: ${fmt(a - b)}.`,
    ],
    walkthrough: negativeWalk(a, b),
    shortcutFits: true,
  }
}
