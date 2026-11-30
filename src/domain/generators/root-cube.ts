import { int } from '../rng'
import type { Level } from '../techniques'
import type { Generator } from './types'
import { CBRT, DIGITS } from './root-util'
import { exact } from './util'
import { cubePerfectWalk } from './walk-root'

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
      walkthrough: cubePerfectWalk(a),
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
    walkthrough: cubePerfectWalk(a),
    shortcutFits: true,
  }
}
