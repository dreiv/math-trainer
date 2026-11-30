import { int, pick } from '../rng'
import type { Level } from '../techniques'
import type { Generator } from './types'
import { exact } from './util'
import { factorDivisorWalk, remainderWalk } from './walk-div'
import { missingFactorWalk, skipped } from './walk-shared'

const MINUS = '−'
export const divide = (p: number, d: number) => ({ prompt: `${p} ÷ ${d}`, expr: `${p}/${d}` })

/** Nearby-multiple method for an exact `p ÷ d = q`. */
export function missingFactorSteps(p: number, d: number, q: number): string[] {
  const q0 = q >= 10 ? Math.floor(q / 10) * 10 : 5
  if (q < 6 || q === q0) {
    return [`Ask: what × ${d} = ${p}?`, `${q} × ${d} = ${p}, so the answer is ${q}.`]
  }
  return [
    `Start from a nearby multiple: ${q0} × ${d} = ${q0 * d}.`,
    `${p} ${MINUS} ${q0 * d} = ${p - q0 * d}, which is ${q - q0} × ${d}.`,
    `${q0} + ${q - q0} = ${q}.`,
  ]
}

/** `[dMin, dMax, qMin, qMax]` per level. */
const MISSING: Record<Level, readonly [number, number, number, number]> = {
  1: [2, 12, 6, 20],
  2: [12, 25, 10, 40],
  3: [13, 99, 10, 60],
  4: [13, 99, 20, 99],
  5: [13, 99, 30, 150],
}

export const divMissingFactor: Generator = ({ rng, level }) => {
  const [dMin, dMax, qMin, qMax] = MISSING[level]
  const d = int(rng, dMin, dMax)
  const q = int(rng, qMin, qMax)
  return {
    ...divide(d * q, d),
    answer: exact(q),
    explanation: missingFactorSteps(d * q, d, q),
    walkthrough: missingFactorWalk(d * q, d, q),
    shortcutFits: true,
  }
}

/** `[dMin, dMax, pMin, pMax]` per level. */
const REMAINDER: Record<Level, readonly [number, number, number, number]> = {
  1: [6, 12, 100, 300],
  2: [6, 15, 100, 500],
  3: [13, 29, 300, 999],
  4: [13, 49, 1000, 4999],
  5: [23, 99, 1000, 9999],
}

export const divRemainder: Generator = ({ rng, level }) => {
  const [dMin, dMax, pMin, pMax] = REMAINDER[level]
  const d = int(rng, dMin, dMax)
  let p = int(rng, pMin, pMax)
  while (p % d === 0) p++ // the remainder is never 0
  const q = Math.floor(p / d)
  const r = p - q * d
  const q0 = Math.floor(q / 10) * 10
  const steps =
    q0 === 0
      ? [
          `${q} × ${d} = ${q * d} is the largest multiple of ${d} up to ${p}.`,
          `${p} ${MINUS} ${q * d} = ${r}.`,
        ]
      : [
          `${q0} × ${d} = ${q0 * d}; ${p} ${MINUS} ${q0 * d} = ${p - q0 * d}.`,
          `${d} fits ${q - q0} more ${q - q0 === 1 ? 'time' : 'times'} (${(q - q0) * d}).`,
          `${p - q0 * d} ${MINUS} ${(q - q0) * d} = ${r}.`,
        ]
  return {
    prompt: `Remainder of ${p} ÷ ${d}`,
    expr: `mod(${p},${d})`,
    answer: exact(r),
    explanation: steps,
    walkthrough: remainderWalk(p, d),
    shortcutFits: true,
  }
}

const PRIMES = [13, 17, 19, 23, 29, 31, 37, 41, 43, 47] as const

export const divFactorDivisor: Generator = ({ rng, level, decoy }) => {
  const [qMin, qMax] = level >= 4 ? [20, 199] : [10, 60]
  const q = int(rng, qMin, qMax)
  if (decoy) {
    const d = pick(rng, PRIMES)
    const why = `${d} is prime, so it cannot be split into two smaller factors.`
    return {
      ...divide(d * q, d),
      answer: exact(q),
      explanation: [why, ...missingFactorSteps(d * q, d, q)],
      walkthrough: skipped(missingFactorWalk(d * q, d, q), why),
      shortcutFits: false,
    }
  }
  let f1 = int(rng, 2, 9)
  let f2 = int(rng, 2, 9)
  while (f1 * f2 < 12) {
    f1 = int(rng, 2, 9)
    f2 = int(rng, 2, 9)
  }
  const d = f1 * f2
  const p = d * q
  return {
    ...divide(p, d),
    answer: exact(q),
    explanation: [
      `${d} = ${f1} × ${f2}.`,
      `${p} ÷ ${f1} = ${p / f1}.`,
      `${p / f1} ÷ ${f2} = ${q}.`,
    ],
    walkthrough: factorDivisorWalk(p, f1, f2, q),
    shortcutFits: true,
  }
}
