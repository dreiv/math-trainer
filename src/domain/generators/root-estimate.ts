import { chance, int } from '../rng'
import type { Level } from '../techniques'
import type { Generator } from './types'
import { CBRT, estimate, firstCorrection, isSquare, MINUS, newtonStep, SQRT } from './root-util'
import { cubeEstimateWalk, newtonWalk, scaledRootWalk } from './walk-root-estimate'

/** The rounded true value of an estimate answer, for the closing line of an explanation. */
const shownValue = (n: number, root: (x: number) => number): string => root(n).toFixed(2)

export const rootScaled: Generator = ({ rng, level }) => {
  let m = int(rng, 2, 99)
  while (isSquare(m)) m = int(rng, 2, 99)
  const big = level >= 5 && chance(rng, 0.5)
  const [scale, root] = big ? [10000, 100] : [100, 10]
  const n = m * scale
  const a = Math.round(Math.sqrt(m))
  const k = m - a * a // never 0: m is not a square
  const sign: 1 | -1 = k > 0 ? 1 : -1
  const x1 = firstCorrection(a, sign, Math.abs(k))
  // A far-from-square m (or a big scale) needs the Newton step too, otherwise scaling magnifies the error.
  const refine = big || Math.abs(k) > a / 2
  const x = refine ? newtonStep(x1, m) : x1
  const op = sign === 1 ? '+' : MINUS
  const refined = refine ? `, one Newton step: ${x.toFixed(3)}` : ''
  return {
    prompt: `Estimate ${SQRT}${n} (2 decimals)`,
    expr: `sqrt(${n})`,
    answer: estimate(Math.sqrt(n)),
    explanation: [
      `${n} = ${m} × ${scale}, so ${SQRT}${n} = ${SQRT}${m} × ${root}.`,
      `${SQRT}${m}: ${a}² = ${a * a}, so ${a} ${op} ${Math.abs(k)}/${2 * a} ≈ ${x1.toFixed(3)}${refined}.`,
      `${x.toFixed(3)} × ${root} ≈ ${(x * root).toFixed(2)}; the true value is ${shownValue(n, Math.sqrt)}.`,
    ],
    walkthrough: scaledRootWalk(m, scale, root, refine),
    shortcutFits: true,
  }
}

const NEWTON_A: Record<Level, [number, number]> = {
  1: [8, 30],
  2: [8, 30],
  3: [8, 30],
  4: [8, 30],
  5: [10, 60],
}

export const rootNewton: Generator = ({ rng, level }) => {
  const [lo, hi] = NEWTON_A[level]
  const a = int(rng, lo, hi)
  const k = int(rng, Math.floor(a / 2) + 1, a) // a/2 < k <= a
  const n = a * a + k
  const x1 = firstCorrection(a, 1, k)
  return {
    prompt: `Estimate ${SQRT}${n} (2 decimals)`,
    expr: `sqrt(${n})`,
    answer: estimate(Math.sqrt(n)),
    explanation: [
      `Nearest square below: ${a}² = ${a * a}, and ${n} ${MINUS} ${a * a} = ${k}.`,
      `First correction: ${a} + ${k}/${2 * a} ≈ ${x1.toFixed(3)}.`,
      `One Newton step: (${x1.toFixed(3)} + ${n}/${x1.toFixed(3)}) / 2 ≈ ${newtonStep(x1, n).toFixed(3)}, so ${SQRT}${n} ≈ ${shownValue(n, Math.sqrt)}.`,
    ],
    walkthrough: newtonWalk(a, k),
    shortcutFits: true,
  }
}

export const rootCubeEstimate: Generator = ({ rng }) => {
  const a = int(rng, 4, 9)
  const k = int(rng, 1, Math.floor((a * a) / 3)) // k <= a²/3
  const sign: 1 | -1 = chance(rng, 0.5) ? 1 : -1
  const cube = a ** 3
  const n = cube + sign * k
  const op = sign === 1 ? '+' : MINUS
  const gap =
    sign === 1
      ? `${n} ${MINUS} ${cube} = ${k}, so ${n} is ${k} above ${cube}`
      : `${cube} ${MINUS} ${n} = ${k}, so ${n} is ${k} below ${cube}`
  const x = a + (sign * k) / (3 * a * a)
  return {
    prompt: `Estimate ${CBRT}${n} (2 decimals)`,
    expr: `cbrt(${n})`,
    answer: estimate(Math.cbrt(n)),
    explanation: [
      `Nearest cube: ${a}³ = ${cube}.`,
      `${gap}.`,
      `${a} ${op} ${k}/(3 × ${a}²) = ${a} ${op} ${k}/${3 * a * a} ≈ ${x.toFixed(3)}, so ${CBRT}${n} ≈ ${shownValue(n, Math.cbrt)}.`,
    ],
    walkthrough: cubeEstimateWalk(a, k, sign),
    shortcutFits: true,
  }
}
