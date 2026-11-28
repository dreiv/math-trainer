import { TECHNIQUES, type TechniqueId } from './techniques'
import type { Attempt } from './types'

export interface TechniqueStats {
  techniqueId: TechniqueId
  title: string
  guideSection: string
  attempts: number
  rightCount: number
  /** Share of attempts graded right, 0-100 (one decimal). */
  rightPercent: number
  /** Mean time of the right answers; null when there is none. */
  meanMsRight: number | null
}

type AttemptLike = Pick<Attempt, 'techniqueId' | 'grade' | 'timeMs'>

/** Per-technique statistics, in the order of `TECHNIQUES`; techniques without attempts are left out. */
export function techniqueStats(attempts: readonly AttemptLike[]): TechniqueStats[] {
  return TECHNIQUES.flatMap((technique) => {
    const mine = attempts.filter((a) => a.techniqueId === technique.id)
    if (mine.length === 0) return []
    const rights = mine.filter((a) => a.grade === 'right')
    return [
      {
        techniqueId: technique.id,
        title: technique.title,
        guideSection: technique.guideSection,
        attempts: mine.length,
        rightCount: rights.length,
        rightPercent: Math.round((rights.length / mine.length) * 1000) / 10,
        meanMsRight:
          rights.length === 0 ? null : rights.reduce((sum, a) => sum + a.timeMs, 0) / rights.length,
      },
    ]
  })
}

/** The `count` techniques with the lowest right %, ties broken by more attempts, then by title. */
export function weakest(stats: readonly TechniqueStats[], count: number): TechniqueStats[] {
  // toSorted() needs lib ES2023; sort() is safe here because the array is copied first.
  // oxlint-disable-next-line unicorn/no-array-sort
  const sorted = [...stats].sort(
    (a, b) =>
      a.rightPercent - b.rightPercent || b.attempts - a.attempts || a.title.localeCompare(b.title),
  )
  return sorted.slice(0, count)
}
