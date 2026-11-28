import { levelHint } from './grading'
import type { Level } from './types'

export type LevelAdvice = { kind: 'raise' | 'lower' | 'stay'; level: Level } | { kind: 'top' }

/** What a finished session suggests for the next one. */
export function levelAdvice(percent: number, count: number, level: Level): LevelAdvice {
  const hint = levelHint(percent, count, level)
  if (hint.action === 'stay' && level === 5 && percent >= 90) return { kind: 'top' }
  return { kind: hint.action, level: hint.level }
}
