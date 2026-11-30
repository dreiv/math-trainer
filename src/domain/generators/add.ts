import { chance, int, type Rng } from '../rng'
import type { Level } from '../techniques'
import type { Generator } from './types'
import { digits, exact, fmtDp, placeValueAddSteps } from './util'
import { compensateAddWalk, decimalsAddWalk, transferWalk } from './walk-add'
import { placeValueAddWalk, skipped } from './walk-shared'

const plus = (a: number, b: number) => ({ prompt: `${a} + ${b}`, expr: `${a}+${b}` })

/** Round number used by the compensation and transfer techniques, per level. */
const COMPENSATE_BASE: Record<Level, number> = { 1: 10, 2: 100, 3: 100, 4: 1000, 5: 1000 }
const TRANSFER_BASE: Record<Level, number> = { 1: 10, 2: 10, 3: 100, 4: 100, 5: 1000 }
const PLACE_DIGITS: Record<Level, number> = { 1: 2, 2: 3, 3: 4, 4: 4, 5: 4 }

export const addPlaceValue: Generator = ({ rng, level }) => {
  const d = PLACE_DIGITS[level]
  let a = 0
  let b = 0
  do {
    a = digits(rng, d)
    b = digits(rng, d)
  } while ((a % 10) + (b % 10) < 10) // at least one carry
  return {
    ...plus(a, b),
    answer: exact(a + b),
    explanation: placeValueAddSteps(a, b),
    walkthrough: placeValueAddWalk(a, b),
    shortcutFits: true,
  }
}

export const addRoundCompensate: Generator = ({ rng, level, decoy }) => {
  const base = COMPENSATE_BASE[level]
  const k = decoy ? int(rng, 4, 6) : int(rng, 1, 3)
  const rounded = int(rng, 2, 9) * base
  const near = rounded - k
  const other = digits(rng, String(base).length)
  const [a, b] = chance(rng, 0.5) ? [near, other] : [other, near]
  const why = `${near} is ${k} below ${rounded}: the correction is awkward to carry.`
  const steps = decoy
    ? [why, ...placeValueAddSteps(a, b)]
    : [
        `Round ${near} up to ${rounded} (${k} too many).`,
        `${other} + ${rounded} = ${other + rounded}.`,
        `Take back the ${k}: ${other + rounded} − ${k} = ${a + b}.`,
      ]
  const walkthrough = decoy
    ? skipped(placeValueAddWalk(a, b), why)
    : compensateAddWalk(a, b, near, rounded, k)
  return {
    ...plus(a, b),
    answer: exact(a + b),
    explanation: steps,
    walkthrough,
    shortcutFits: !decoy,
  }
}

/** An addend whose last digit is 4 or 5 and which sits far from a multiple of `base`. */
function farFromRound(rng: Rng, d: number, base: number): number {
  for (;;) {
    const n = Math.floor(digits(rng, d) / 10) * 10 + (chance(rng, 0.5) ? 4 : 5)
    if (base === 10 || (n % base >= base * 0.2 && n % base <= base * 0.8)) return n
  }
}

export const addTransfer: Generator = ({ rng, level, decoy }) => {
  const base = TRANSFER_BASE[level]
  const d = String(base).length
  const b = digits(rng, d)
  if (decoy) {
    const a = farFromRound(rng, d, base)
    const why = `Neither ${a} nor ${b} is within 4 of a round number, so a transfer does not help.`
    return {
      ...plus(a, b),
      answer: exact(a + b),
      explanation: [why, ...placeValueAddSteps(a, b)],
      walkthrough: skipped(placeValueAddWalk(a, b), why),
      shortcutFits: false,
    }
  }
  const k = int(rng, 1, 4)
  const a = int(rng, 2, 9) * base - k
  return {
    ...plus(a, b),
    answer: exact(a + b),
    explanation: [
      `Move ${k} from ${b} to ${a}: ${a} becomes ${a + k}, ${b} becomes ${b - k}.`,
      `${a + k} + ${b - k} = ${a + b}.`,
    ],
    walkthrough: transferWalk(a, b, k),
    shortcutFits: true,
  }
}

export const addDecimals: Generator = ({ rng, level }) => {
  const dp = level <= 3 ? 1 : 2
  const scaled = () => Math.floor(digits(rng, dp + 2) / 10) * 10 + int(rng, 1, 9) // last digit non-zero
  const a = scaled()
  const b = scaled()
  const text = (n: number) => fmtDp(n, dp)
  const unit = dp === 1 ? 'tenths' : 'hundredths'
  return {
    prompt: `${text(a)} + ${text(b)}`,
    expr: `${text(a)}+${text(b)}`,
    answer: exact(a + b, dp),
    explanation: [
      `Ignore the point and add the ${unit}: ${a} + ${b} = ${a + b}.`,
      `Put the point back: ${text(a + b)}.`,
    ],
    walkthrough: decimalsAddWalk(a, b, dp),
    shortcutFits: true,
  }
}
