import { chance, int, pick } from '../rng'
import type { Level } from '../techniques'
import type { Generator } from './types'
import { divide, missingFactorSteps } from './div'
import { exact, exactStripped, plainInt, shown } from './util'
import { approxWalk, decimalScaleWalk, scaleRatioWalk } from './walk-div'
import { missingFactorWalk, skipped } from './walk-shared'

/** Multiplier `mult` turns the divisor into `10 ** k`: 25 × 4 = 100. */
const SCALE = {
  5: { k: 1, mult: 2 },
  25: { k: 2, mult: 4 },
  50: { k: 2, mult: 2 },
  125: { k: 3, mult: 8 },
  250: { k: 3, mult: 4 },
} as const
const SCALE_DIVISORS = [5, 25, 50, 125, 250] as const
const AWKWARD = [13, 17, 19, 23] as const

const N_RANGE: Record<Level, readonly [number, number]> = {
  1: [100, 999],
  2: [100, 999],
  3: [100, 999],
  4: [500, 4999],
  5: [1000, 9999],
}

export const divScaleRatio: Generator = ({ rng, level, decoy }) => {
  const [lo, hi] = N_RANGE[level]
  if (decoy) {
    const d = pick(rng, AWKWARD)
    const q = int(rng, 10, 60)
    const why = `${d} has no neat multiplier that makes a power of 10, so scaling both sides does not help.`
    return {
      ...divide(d * q, d),
      answer: exact(q),
      explanation: [why, ...missingFactorSteps(d * q, d, q)],
      walkthrough: skipped(missingFactorWalk(d * q, d, q), why),
      shortcutFits: false,
    }
  }
  const d = pick(rng, SCALE_DIVISORS)
  const { k, mult } = SCALE[d]
  let n = int(rng, lo, hi)
  while (n % d === 0) n++ // keep a decimal in the answer
  return {
    ...divide(n, d),
    answer: exactStripped(n * mult, k),
    explanation: [
      `${d} × ${mult} = ${10 ** k}, so scale both sides by ${mult}.`,
      `${n} × ${mult} = ${n * mult}.`,
      `${n * mult} ÷ ${10 ** k} = ${shown(n * mult, k)}.`,
    ],
    walkthrough: scaleRatioWalk(n, d, mult, k),
    shortcutFits: true,
  }
}

export const divDecimalScale: Generator = ({ rng, level }) => {
  const s = level >= 5 ? 2 : 1
  const d = plainInt(rng, 2)
  const q = int(rng, 5, 60)
  const p = d * q
  const a = shown(p, s)
  const b = shown(d, s)
  return {
    prompt: `${a} ÷ ${b}`,
    expr: `${a}/${b}`,
    answer: exact(q),
    explanation: [
      `Scale both numbers by ${10 ** s}: ${a} becomes ${p} and ${b} becomes ${d}.`,
      `${p} ÷ ${d} = ${q}.`,
      `Check: ${d} × ${q} = ${p}.`,
    ],
    walkthrough: decimalScaleWalk(a, b, p, d, s),
    shortcutFits: true,
  }
}

const ANCHORS: Record<Level, readonly number[]> = {
  1: [20, 25, 30, 40, 50],
  2: [20, 25, 30, 40, 50],
  3: [20, 25, 30, 40, 50],
  4: [20, 25, 30, 40, 50],
  5: [40, 50, 60, 75, 80, 90],
}

export const divApprox: Generator = ({ rng, level }) => {
  const c = pick(rng, ANCHORS[level])
  const gap = int(rng, 1, 2)
  const above = chance(rng, 0.5)
  const d = above ? c + gap : c - gap
  const m = int(rng, 10, 60)
  const n = c * m
  const value = Math.round((n / d) * 10) / 10
  const adjust = ((m * gap) / c).toFixed(1)
  return {
    prompt: `Estimate ${n} ÷ ${d} (1 decimal)`,
    expr: `${n}/${d}`,
    answer: { kind: 'number', value, precision: 1, mode: 'estimate' },
    explanation: [
      `${d} is ${gap} ${above ? 'above' : 'below'} ${c}: use ${c} as the anchor.`,
      `${n} ÷ ${c} = ${m}.`,
      `${gap}/${c} of ${m} is about ${adjust}, so the answer is slightly ${above ? 'smaller' : 'larger'}: ${value.toFixed(1)}.`,
    ],
    walkthrough: approxWalk(n, d, c, value, adjust),
    shortcutFits: true,
  }
}
