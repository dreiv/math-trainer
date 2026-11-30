import { chance, int } from '../rng'
import type { Level } from '../techniques'
import type { Generator } from './types'
import { exact, partialProductSteps } from './util'
import { midpointWalk, nearBaseWalk, squareNearBaseWalk } from './walk-base'
import { partialProductWalk, skipped } from './walk-shared'

const MINUS = '−'
const times = (a: number, b: number) => ({ prompt: `${a} × ${b}`, expr: `${a}*${b}` })

interface MidRange {
  unit: number
  min: number
  max: number
  dMax: number
}
const MIDPOINT: Record<Level, MidRange> = {
  1: { unit: 5, min: 20, max: 100, dMax: 5 },
  2: { unit: 5, min: 20, max: 100, dMax: 5 },
  3: { unit: 5, min: 20, max: 100, dMax: 5 },
  4: { unit: 10, min: 50, max: 200, dMax: 9 },
  5: { unit: 10, min: 100, max: 500, dMax: 15 },
}

export const mulMidpoint: Generator = ({ rng, level, decoy }) => {
  const { unit, min, max, dMax } = MIDPOINT[level]
  const m = unit * int(rng, min / unit, max / unit)
  const d = int(rng, 1, dMax)
  if (decoy) {
    const a = m - d
    const b = m + d + int(rng, 1, 2) // not symmetric around any round number
    const why = `${a} and ${b} are not the same distance from a round number, so the difference of squares does not apply.`
    return {
      ...times(a, b),
      answer: exact(a * b),
      explanation: [why, ...partialProductSteps(a, b)],
      walkthrough: skipped(partialProductWalk(a, b), why),
      shortcutFits: false,
    }
  }
  const [a, b] = [m - d, m + d]
  return {
    ...times(a, b),
    answer: exact(a * b),
    explanation: [
      `${a} and ${b} sit ${d} either side of ${m}.`,
      `${m}² ${MINUS} ${d}² = ${m * m} ${MINUS} ${d * d}.`,
      `= ${a * b}.`,
    ],
    walkthrough: midpointWalk(a, b, m, d),
    shortcutFits: true,
  }
}

const SQUARE_BASE: Record<Level, number> = { 1: 100, 2: 100, 3: 100, 4: 50, 5: 1000 }

export const mulSquareNearBase: Generator = ({ rng, level, decoy }) => {
  const base = SQUARE_BASE[level]
  const d = decoy ? int(rng, 12, 19) : int(rng, 1, 6)
  const up = chance(rng, 0.5)
  const op = up ? '+' : MINUS
  const n = up ? base + d : base - d
  const why = `${d} is large: the cross term and ${d}² are no longer easy.`
  const steps = decoy
    ? [why, ...partialProductSteps(n, n)]
    : [
        `${n} = ${base} ${op} ${d}.`,
        `${base}² ${op} 2 × ${base} × ${d} + ${d}² = ${base * base} ${op} ${2 * base * d} + ${d * d}.`,
        `= ${n * n}.`,
      ]
  return {
    prompt: `${n}²`,
    expr: `${n}*${n}`,
    answer: exact(n * n),
    explanation: steps,
    walkthrough: decoy ? skipped(partialProductWalk(n, n), why) : squareNearBaseWalk(n, base, d),
    shortcutFits: !decoy,
  }
}

export const mulNearBase: Generator = ({ rng, level, decoy }) => {
  const base = level === 5 ? 1000 : 100
  const [lo, hi] = decoy ? (base === 100 ? [11, 19] : [35, 60]) : base === 100 ? [2, 9] : [2, 30]
  const x = int(rng, lo, hi)
  const y = int(rng, lo, hi)
  const up = chance(rng, 0.5)
  const [s, sign] = up ? (['+', 1] as const) : ([MINUS, -1] as const)
  const a = base + sign * x
  const b = base + sign * y
  const cross = a + sign * y
  const [p, q] = chance(rng, 0.5) ? [a, b] : [b, a]
  const zeros = String(base).length - 1
  const join = decoy
    ? `${x * y} has more than ${zeros} digits, so it carries: ${cross * base} + ${x * y} = ${a * b}.`
    : `${cross * base} + ${x * y} = ${a * b}.`
  return {
    ...times(p, q),
    answer: exact(a * b),
    explanation: [
      `${a} = ${base} ${s} ${x} and ${b} = ${base} ${s} ${y}.`,
      `Cross-sum: ${a} ${s} ${y} = ${cross}, then ${cross} × ${base} = ${cross * base}.`,
      `Offsets multiplied: ${x} × ${y} = ${x * y}.`,
      join,
    ],
    walkthrough: nearBaseWalk([p, q], base, [x, y], decoy),
    shortcutFits: !decoy,
  }
}
