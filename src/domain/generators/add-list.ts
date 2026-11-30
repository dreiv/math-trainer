import { chance, int, shuffle } from '../rng'
import type { Generator } from './types'
import { exact, fmt, runningSteps } from './util'
import { complementsWalk, leftToRightWalk } from './walk-add'
import { skipped } from './walk-shared'

export const addComplementsList: Generator = ({ rng, level, decoy }) => {
  const target = level <= 2 ? 10 : 100
  const total = int(rng, 4, 6)
  const half = target / 2
  const low = target === 10 ? 1 : 11
  if (decoy) {
    // Each complement class is used on one side only, so no two terms sum to the target.
    const flipped = new Map<number, boolean>()
    const terms: number[] = []
    for (let i = 0; i < total; i++) {
      const x = int(rng, low, half - 1)
      if (!flipped.has(x)) flipped.set(x, chance(rng, 0.5))
      terms.push(flipped.get(x) ? target - x : x)
    }
    const sum = terms.reduce((s, t) => s + t, 0)
    const why = `No two numbers make ${target}, so grouping complements does not help.`
    return {
      prompt: terms.join(' + '),
      expr: terms.join('+'),
      answer: exact(sum),
      explanation: [why, `Add left to right: ${runningSteps(terms[0] ?? 0, terms.slice(1), '+')}.`],
      walkthrough: skipped(leftToRightWalk(terms), why),
      shortcutFits: false,
    }
  }
  const pairCount = total === 6 ? int(rng, 2, 3) : 2
  const pairs = Array.from({ length: pairCount }, () => {
    const x = int(rng, low, target - low)
    return [x, target - x] as const
  })
  const rest = Array.from({ length: total - 2 * pairCount }, () => int(rng, low, half - 1))
  const terms = shuffle(rng, [...pairs.flat(), ...rest])
  const restSum = rest.reduce((s, t) => s + t, 0)
  const sum = pairCount * target + restSum
  return {
    prompt: terms.join(' + '),
    expr: terms.join('+'),
    answer: exact(sum),
    explanation: [
      `Pair the numbers that make ${target}: ${pairs.map(([x, y]) => `${x} + ${y}`).join(', ')}.`,
      `${pairCount} × ${target} = ${pairCount * target}${rest.length ? `, plus the rest: ${rest.join(' + ')} = ${restSum}` : ''}.`,
      `Total: ${fmt(sum)}.`,
    ],
    walkthrough: complementsWalk(terms, pairs, rest, target),
    shortcutFits: true,
  }
}
