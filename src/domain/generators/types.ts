import type { Level } from '../techniques'
import type { Rng } from '../rng'
import type { Problem } from '../types'

/** Everything a generator may use. `rng` is stateful: each draw advances it. */
interface GeneratorContext {
  rng: Rng
  level: Level
  /** When true the technique's shortcut should be inconvenient; the problem sets `shortcutFits: false`. */
  decoy: boolean
}

/** The part of a `Problem` a generator writes; `generate()` adds id, technique, family and level. */
export type ProblemBody = Pick<
  Problem,
  'prompt' | 'expr' | 'answer' | 'explanation' | 'walkthrough' | 'shortcutFits'
>

export type Generator = (ctx: GeneratorContext) => ProblemBody
