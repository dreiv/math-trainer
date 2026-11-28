import { DIAGNOSTIC } from './diagnostic'
import { generate } from './generators'
import { makeRng } from './rng'
import { pickTechnique, techniquesForFocus } from './scheduler'
import { TECHNIQUES, type Level, type TechniqueId } from './techniques'
import type { Cards, Problem, Session, Settings } from './types'

export const SEED_RANGE = 2 ** 31
export const SEED_STEP = 7919
/** How often a repeated `expr` is retried with the next seed before it is accepted. */
const MAX_RETRIES = 5

type PlanEntry = Session['plan'][number]

export interface BuiltPlan {
  plan: PlanEntry[]
  problems: Problem[]
}

export const toLevel = (n: number): Level => Math.min(5, Math.max(1, Math.round(n))) as Level

const minLevel = (id: TechniqueId): number => TECHNIQUES.find((t) => t.id === id)?.minLevel ?? 1

function buildProblem(entry: PlanEntry, index: number, level: Level): Problem {
  return generate(entry.techniqueId, level, makeRng(entry.seed), `${entry.seed}-${index}`)
}

/** The first of `seed, seed + 1, …` (at most 6 tries) whose `expr` is not in `used`. */
function uniqueProblem(
  techniqueId: TechniqueId,
  baseSeed: number,
  index: number,
  level: Level,
  used: ReadonlySet<string>,
): { entry: PlanEntry; problem: Problem } {
  let entry: PlanEntry = { techniqueId, seed: baseSeed }
  let problem = buildProblem(entry, index, level)
  for (let retry = 1; retry <= MAX_RETRIES && used.has(problem.expr); retry++) {
    entry = { techniqueId, seed: (baseSeed + retry) % SEED_RANGE }
    problem = buildProblem(entry, index, level)
  }
  return { entry, problem }
}

export interface PlanInput {
  settings: Settings
  cards: Cards
  seed: number
  now: Date
}

/**
 * Builds the session plan and its problems up front. Diagnostic mode uses the fixed 13 problems.
 * Otherwise every question picks a technique with `pickTechnique`, without repeating a technique
 * until all candidates have been used (the card schedule does not change while the plan is built,
 * so without this a single due technique would fill the whole session).
 */
export function buildPlan({ settings, cards, seed, now }: PlanInput): BuiltPlan {
  if (settings.mode === 'diagnostic') {
    return {
      plan: DIAGNOSTIC.map((p) => ({ techniqueId: p.techniqueId, seed: 0 })),
      problems: [...DIAGNOSTIC],
    }
  }

  const { level } = settings
  const pool = techniquesForFocus(settings.mode === 'focus' ? settings.focus : null)
  const atLevel = pool.filter((id) => minLevel(id) <= level)
  const candidates = atLevel.length > 0 ? atLevel : pool
  const pickRng = makeRng((seed ^ 0x5bd1e995) >>> 0)

  const plan: PlanEntry[] = []
  const problems: Problem[] = []
  const usedExpr = new Set<string>()
  let usedTechniques = new Set<TechniqueId>()

  for (let index = 0; index < settings.questionCount; index++) {
    let enabled = candidates.filter((id) => !usedTechniques.has(id))
    if (enabled.length === 0) {
      usedTechniques = new Set()
      enabled = candidates
    }
    const techniqueId = pickTechnique({ cards, enabled, level, now, rng: pickRng })
    usedTechniques.add(techniqueId)
    const baseSeed = (seed + index * SEED_STEP) % SEED_RANGE
    const { entry, problem } = uniqueProblem(techniqueId, baseSeed, index, level, usedExpr)
    usedExpr.add(problem.expr)
    plan.push(entry)
    problems.push(problem)
  }
  return { plan, problems }
}

/** Regenerates the problems of a stored session from its plan (identical on every call). */
export function buildProblems(session: Pick<Session, 'mode' | 'level' | 'plan'>): Problem[] {
  if (session.mode === 'diagnostic') return [...DIAGNOSTIC]
  const level = toLevel(session.level)
  return session.plan.map((entry, index) => buildProblem(entry, index, level))
}

export function makeSession(input: {
  id: string
  settings: Settings
  plan: PlanEntry[]
  seed: number
  now: Date
}): Session {
  const { id, settings, plan, seed, now } = input
  const diagnostic = settings.mode === 'diagnostic'
  return {
    id,
    startedAt: now.toISOString(),
    mode: settings.mode,
    level: diagnostic ? 1 : settings.level,
    focus: settings.mode === 'focus' ? settings.focus : null,
    seed,
    plan,
    attempts: [],
    finishedAt: null,
  }
}

const COUNTS = [5, 10, 20] as const

/** Settings for "Practice again": the finished session's mode, level and focus, a fresh seed. */
export function settingsFromSession(session: Session, base: Settings): Settings {
  const count = COUNTS.find((n) => n === session.plan.length)
  return {
    ...base,
    mode: session.mode,
    level: toLevel(session.level),
    focus: session.focus,
    questionCount: count ?? base.questionCount,
  }
}
