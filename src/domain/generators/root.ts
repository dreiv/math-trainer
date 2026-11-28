import { chance, int } from '../rng'
import type { Level } from '../techniques'
import type { Generator } from './types'
import {
  CBRT,
  DIGITS,
  estimate,
  firstCorrection,
  isSquareFree,
  MINUS,
  newtonStep,
  primeFactors,
  SQRT,
} from './root-util'
import { exact } from './util'

const PERFECT_MAX: Record<Level, number> = { 1: 15, 2: 25, 3: 25, 4: 35, 5: 50 }

export const rootPerfect: Generator = ({ rng, level }) => {
  const draw = int(rng, 4, PERFECT_MAX[level])
  const a = draw % 10 === 0 ? draw - 1 : draw // a multiple of ten has no bounding step
  const n = a * a
  const lo = Math.floor(a / 10) * 10
  const endings = DIGITS.filter((d) => (d * d) % 10 === n % 10).join(' or ')
  return {
    prompt: `${SQRT}${n}`,
    expr: `sqrt(${n})`,
    answer: exact(a),
    explanation: [
      `${lo}² = ${lo * lo} and ${lo + 10}² = ${(lo + 10) ** 2}, so ${SQRT}${n} is between ${lo} and ${lo + 10}.`,
      `${n} ends in ${n % 10}, so the root ends in ${endings}.`,
      `${a}² = ${n}, so ${SQRT}${n} = ${a}.`,
    ],
    shortcutFits: true,
  }
}

const SQUARE_FREE = [2, 3, 5, 6, 7, 10, 11, 13, 14, 15]
const SIMPLIFY_C: Record<Level, [number, number]> = {
  1: [2, 6],
  2: [2, 6],
  3: [2, 6],
  4: [2, 9],
  5: [3, 12],
}

export const rootSimplify: Generator = ({ rng, level, decoy }) => {
  if (decoy) {
    let n = int(rng, 20, 150)
    while (!isSquareFree(n)) n = int(rng, 20, 150)
    const factors = primeFactors(n)
    const why =
      factors.length === 1
        ? `${n} is prime, so no perfect square divides it.`
        : `${n} = ${factors.join(' × ')} has no repeated factor, so no perfect square divides it.`
    return {
      prompt: `Simplify ${SQRT}${n}`,
      expr: `sqrt(${n})`,
      answer: { kind: 'radical', coeff: 1, radicand: n },
      explanation: [why, `${SQRT}${n} is already simplified.`],
      shortcutFits: false,
    }
  }
  const [lo, hi] = SIMPLIFY_C[level]
  const c = int(rng, lo, hi)
  const r = SQUARE_FREE[int(rng, 0, SQUARE_FREE.length - 1)] ?? 2 // index is in range
  const n = c * c * r
  return {
    prompt: `Simplify ${SQRT}${n}`,
    expr: `sqrt(${n})`,
    answer: { kind: 'radical', coeff: c, radicand: r },
    explanation: [
      `Find the largest perfect square that divides ${n}: ${c * c} × ${r} = ${n}.`,
      `${SQRT}${c * c} = ${c}, so ${SQRT}${n} = ${c}${SQRT}${r}.`,
    ],
    shortcutFits: true,
  }
}

const CUBE_MAX: Record<Level, number> = { 1: 12, 2: 12, 3: 12, 4: 20, 5: 20 }

export const rootCubePerfect: Generator = ({ rng, level }) => {
  const a = int(rng, 3, CUBE_MAX[level])
  const n = a ** 3
  if (a < 10) {
    return {
      prompt: `${CBRT}${n}`,
      expr: `cbrt(${n})`,
      answer: exact(a),
      explanation: [`Recall the cube: ${a}³ = ${n}.`, `So ${CBRT}${n} = ${a}.`],
      shortcutFits: true,
    }
  }
  const lo = Math.floor(a / 10) * 10
  const ending = DIGITS.find((d) => d ** 3 % 10 === n % 10)
  return {
    prompt: `${CBRT}${n}`,
    expr: `cbrt(${n})`,
    answer: exact(a),
    explanation: [
      `${lo}³ = ${lo ** 3} and ${lo + 10}³ = ${(lo + 10) ** 3}, so ${CBRT}${n} is between ${lo} and ${lo + 10}.`,
      `${n} ends in ${n % 10}, so the root ends in ${ending}.`,
      `${a}³ = ${n}, so ${CBRT}${n} = ${a}.`,
    ],
    shortcutFits: true,
  }
}

const NEAR_A: Record<Level, [number, number]> = {
  1: [7, 25],
  2: [7, 25],
  3: [7, 25],
  4: [10, 40],
  5: [10, 99],
}

export const rootNearSquare: Generator = ({ rng, level, decoy }) => {
  const [lo, hi] = NEAR_A[level]
  const a = int(rng, lo, hi)
  const half = Math.floor(a / 2)
  // Decoy: k beyond a/2 (but below a - 1, so a² stays the nearest square): one step is not enough.
  const k = decoy ? int(rng, half + 1, a - 2) : int(rng, 1, half)
  const sign: 1 | -1 = chance(rng, 0.5) ? 1 : -1
  const n = a * a + sign * k
  const x1 = firstCorrection(a, sign, k)
  const answer = estimate(Math.sqrt(n))
  const value = answer.kind === 'number' ? answer.value : 0
  const side = sign === 1 ? `${k} above` : `${k} below`
  const diff = sign === 1 ? `${n} ${MINUS} ${a * a}` : `${a * a} ${MINUS} ${n}`
  const op = sign === 1 ? '+' : MINUS
  const head = [`Nearest square: ${a}² = ${a * a}.`, `${diff} = ${k}, so ${n} is ${side} ${a * a}.`]
  const first = `${a} ${op} ${k}/${2 * a} ≈ ${x1.toFixed(3)}`
  return {
    prompt: `Estimate ${SQRT}${n} (2 decimals)`,
    expr: `sqrt(${n})`,
    answer,
    explanation: decoy
      ? [
          `${n} is ${k} from ${a}², too far for one correction: the second decimal would be off.`,
          `First correction: ${first}.`,
          `One Newton step: (${x1.toFixed(3)} + ${n}/${x1.toFixed(3)}) / 2 ≈ ${newtonStep(x1, n).toFixed(3)}, so ${SQRT}${n} ≈ ${value.toFixed(2)}.`,
        ]
      : [...head, `${first}, so ${SQRT}${n} ≈ ${value.toFixed(2)}.`],
    shortcutFits: !decoy,
  }
}
