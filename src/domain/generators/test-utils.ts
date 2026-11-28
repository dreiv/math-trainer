import { expect } from 'vitest'
import { makeRng } from '../rng'
import type { Level, TechniqueId } from '../techniques'
import { GENERATORS } from './index'
import type { ProblemBody } from './types'

export const LEVELS: Level[] = [1, 2, 3, 4, 5]
export const SEEDS = 200

export function make(id: TechniqueId, level: Level, seed: number, decoy: boolean): ProblemBody {
  return GENERATORS[id]({ rng: makeRng(seed), level, decoy })
}

/** Number of decimals written in a numeric token such as `0.24`. */
export const decimals = (token: string): number => token.split('.')[1]?.length ?? 0

/** Token to integer at `dp` decimals, without float arithmetic on the result. */
export const scaled = (token: string, dp: number): number => Math.round(Number(token) * 10 ** dp)

/** Checks every generator must pass: operands in the prompt, 2-4 steps, flag, same seed gives same problem. */
export function expectShape(
  id: TechniqueId,
  level: Level,
  seed: number,
  decoy: boolean,
  hasDecoy: boolean,
  operands: string[],
): ProblemBody {
  const p = make(id, level, seed, decoy)
  for (const operand of operands) expect(p.prompt).toContain(operand)
  expect(p.explanation.length).toBeGreaterThanOrEqual(2)
  expect(p.explanation.length).toBeLessThanOrEqual(4)
  for (const step of p.explanation) expect(step.trim()).not.toBe('')
  expect(p.shortcutFits).toBe(hasDecoy ? !decoy : true)
  expect(make(id, level, seed, decoy)).toEqual(p)
  return p
}

/** Decoys are only requested from level 2, on every fourth seed. */
export const decoyFor = (level: Level, seed: number): boolean => level >= 2 && seed % 4 === 0
