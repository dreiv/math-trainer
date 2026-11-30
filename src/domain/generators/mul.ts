import { chance, int, pick } from '../rng'
import type { Level } from '../techniques'
import type { Generator } from './types'
import { exact, partialProductSteps, plainInt, digits } from './util'
import { convenientWalk, doubleHalveWalk, endsIn5Walk, nearRoundWalk } from './walk-mul'
import { partialProductWalk, skipped } from './walk-shared'

const MINUS = '−'
const times = (a: number, b: number) => ({ prompt: `${a} × ${b}`, expr: `${a}*${b}` })

const CONVENIENT: Record<Level, readonly number[]> = {
  1: [5, 9, 11],
  2: [25, 99],
  3: [25, 99, 125],
  4: [25, 99, 125],
  5: [25, 99, 125],
}

function convenientSteps(n: number, m: number): string[] {
  const x = (k: number) => `${n} × ${k} = ${n * k}`
  switch (m) {
    case 5:
      return [`${x(10)}.`, `Half of it: ${n * 10} ÷ 2 = ${n * 5}.`]
    case 9:
      return [`${x(10)}.`, `Take off one ${n}: ${n * 10} ${MINUS} ${n} = ${n * 9}.`]
    case 11:
      return [`${x(10)}.`, `Add one ${n}: ${n * 10} + ${n} = ${n * 11}.`]
    case 25:
      return [`${x(100)}.`, `A quarter of it: ${n * 100} ÷ 4 = ${n * 25}.`]
    case 99:
      return [`${x(100)}.`, `Take off one ${n}: ${n * 100} ${MINUS} ${n} = ${n * 99}.`]
    default:
      return [`${x(1000)}.`, `An eighth of it: ${n * 1000} ÷ 8 = ${n * 125}.`]
  }
}

export const mulConvenient: Generator = ({ rng, level }) => {
  const m = pick(rng, CONVENIENT[level])
  const n = plainInt(rng, level === 1 ? 2 : int(rng, 2, 3))
  return {
    ...times(n, m),
    answer: exact(n * m),
    explanation: convenientSteps(n, m),
    walkthrough: convenientWalk(n, m),
    shortcutFits: true,
  }
}

const PARTIAL_DIGITS: Record<Level, [number, number]> = {
  1: [2, 1],
  2: [3, 1],
  3: [2, 2],
  4: [2, 2],
  5: [2, 2],
}

export const mulPartialProducts: Generator = ({ rng, level }) => {
  const [da, db] = PARTIAL_DIGITS[level]
  const a = plainInt(rng, da)
  const b = db === 1 ? int(rng, 3, 9) : digits(rng, db)
  return {
    ...times(a, b),
    answer: exact(a * b),
    explanation: partialProductSteps(a, b),
    walkthrough: partialProductWalk(a, b),
    shortcutFits: true,
  }
}

const NEAR_UNIT: Record<Level, number> = { 1: 10, 2: 100, 3: 100, 4: 100, 5: 1000 }
const NEAR_DIGITS: Record<Level, number> = { 1: 2, 2: 2, 3: 2, 4: 3, 5: 3 }

export const mulNearRound: Generator = ({ rng, level, decoy }) => {
  const unit = NEAR_UNIT[level]
  const round = (level === 2 ? 1 : int(rng, 2, 9)) * unit
  const farMin = Math.max(4, Math.ceil((unit * 3) / 10))
  let d = decoy ? int(rng, farMin, unit / 2) : int(rng, 1, 3)
  // A decoy multiplier also ends in 4, 5 or 6, so no nearby multiple of 10 rescues it.
  if (decoy) while (![4, 5, 6].includes(d % 10)) d = int(rng, farMin, unit / 2)
  const up = chance(rng, 0.5)
  const op = up ? '+' : MINUS
  const m = up ? round + d : round - d
  const n = plainInt(rng, NEAR_DIGITS[level])
  const why = `${m} is not within 3 of a round number, so distributing saves little.`
  const steps = decoy
    ? [why, ...partialProductSteps(n, m)]
    : [
        `${m} = ${round} ${op} ${d}, so ${n} × ${m} = ${n} × ${round} ${op} ${n} × ${d}.`,
        `${n} × ${round} = ${n * round}; ${n} × ${d} = ${n * d}.`,
        `${n * round} ${op} ${n * d} = ${n * m}.`,
      ]
  const walkthrough = decoy ? skipped(partialProductWalk(n, m), why) : nearRoundWalk(n, m, round, d)
  return {
    ...times(n, m),
    answer: exact(n * m),
    explanation: steps,
    walkthrough,
    shortcutFits: !decoy,
  }
}

export const mulDoubleHalve: Generator = ({ rng, level, decoy }) => {
  const quarter = level >= 3
  const k = 2 * int(rng, quarter ? 0 : 1, quarter ? 7 : 9) + 1
  const b = (quarter ? 25 : 5) * k
  if (decoy) {
    const a = level >= 4 ? 2 * int(rng, 50, 499) + 1 : 2 * int(rng, 5, 49) + 1
    const why = `${a} and ${b} are both odd, so halving ${a} leaves a fraction.`
    return {
      ...times(a, b),
      answer: exact(a * b),
      explanation: [why, ...partialProductSteps(a, b)],
      walkthrough: skipped(partialProductWalk(a, b), why),
      shortcutFits: false,
    }
  }
  const a = quarter ? 4 * (level >= 4 ? int(rng, 26, 249) : int(rng, 3, 24)) : 2 * int(rng, 6, 49)
  const f = quarter ? 4 : 2
  return {
    ...times(a, b),
    answer: exact(a * b),
    explanation: [
      `Halve ${a}${quarter ? ' twice' : ''}: ${a / f}; double ${b}${quarter ? ' twice' : ''}: ${b * f}.`,
      `${a / f} × ${b * f} = ${a * b}.`,
    ],
    walkthrough: doubleHalveWalk(a, b, f),
    shortcutFits: true,
  }
}

export const mulEndsIn5: Generator = ({ rng, level }) => {
  const n = level >= 4 ? int(rng, 10, 99) : int(rng, 1, 9)
  const x = 10 * n + 5
  return {
    prompt: `${x}²`,
    expr: `${x}*${x}`,
    answer: exact(x * x),
    explanation: [
      `${x} = ${n} \u00d7 10 + 5, so n = ${n}.`,
      `n × (n + 1) = ${n} × ${n + 1} = ${n * (n + 1)}.`,
      `Append 25: ${x * x}.`,
    ],
    walkthrough: endsIn5Walk(x, n),
    shortcutFits: true,
  }
}
