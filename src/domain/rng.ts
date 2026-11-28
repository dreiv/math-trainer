import { uniformInt } from 'pure-rand/distribution/uniformInt'
import { xoroshiro128plusFromState } from 'pure-rand/generator/xoroshiro128plus'
import type { RandomGenerator } from 'pure-rand/types/RandomGenerator'

/** A stateful seeded generator: every helper below advances it. */
export type Rng = RandomGenerator

/** murmur3 finaliser: spreads every input bit over the whole 32-bit word. */
function mix32(x: number): number {
  let h = x | 0
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b)
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35)
  return (h ^ (h >>> 16)) | 0
}

/**
 * Seeded generator. `xoroshiro128plus(seed)` alone gives first draws that are linear in the seed, so
 * consecutive seeds (the session plan uses `seed + index * 7919`) would look correlated. We fill the
 * whole 128-bit state with mixed words instead.
 */
export function makeRng(seed: number): Rng {
  const s = seed | 0
  return xoroshiro128plusFromState([
    mix32(s ^ 0x9e3779b9),
    mix32(s + 0x3c6ef372),
    mix32(s ^ 0xdaa66d2b),
    mix32(s + 0x78dde6e4),
  ])
}

/** Uniform integer in `[min, max]`, both bounds inclusive. */
export function int(rng: Rng, min: number, max: number): number {
  return uniformInt(rng, min, max)
}

export function pick<T>(rng: Rng, array: readonly T[]): T {
  const item = array[int(rng, 0, array.length - 1)]
  if (item === undefined) throw new Error('pick: empty array')
  return item
}

/** True with probability `p` (0 never, 1 always). */
export function chance(rng: Rng, p: number): boolean {
  return int(rng, 0, 999_999) < p * 1_000_000
}

/** Fisher-Yates on a copy; the input is left untouched. */
export function shuffle<T>(rng: Rng, array: readonly T[]): T[] {
  const out = [...array]
  for (let i = out.length - 1; i > 0; i--) {
    const j = int(rng, 0, i)
    const a = out[i] as T // both indexes are in range
    out[i] = out[j] as T
    out[j] = a
  }
  return out
}
