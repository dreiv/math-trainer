import type { Answer, Attempt, Grade, Level } from './types'

/** What the user typed, parsed. `null` = nothing typed (the user grades themselves). */
export type Given = number | { coeff: number; radicand: number } | null

export interface GradeResult {
  grade: Grade
  error: number | null
  relError: number | null
}

export interface SessionScore {
  points: number
  total: number
  percent: number
  rightCount: number
  closeCount: number
  wrongCount: number
  /** Median time of the right answers; 0 when there are none. */
  medianMsRight: number
}

export interface LevelHint {
  action: 'raise' | 'stay' | 'lower'
  level: Level
}

const EPS = 1e-9

function radicalValue(r: { coeff: number; radicand: number }): number {
  return r.coeff * Math.sqrt(r.radicand)
}

function errors(value: number, given: number): { error: number; relError: number | null } {
  const error = given - value
  return { error, relError: value === 0 ? null : Math.abs(error) / Math.abs(value) }
}

/** Auto-grade a typed answer. Returns `null` when nothing was typed. */
export function grade(answer: Answer, given: Given): GradeResult | null {
  if (given === null) return null

  if (answer.kind === 'radical') {
    if (typeof given === 'number') return { grade: 'wrong', error: null, relError: null }
    const answerValue = radicalValue(answer)
    const result = errors(answerValue, radicalValue(given))
    const same = given.coeff === answer.coeff && given.radicand === answer.radicand
    const equalValue = Math.abs(result.error) <= EPS * Math.abs(answerValue)
    return { grade: same ? 'right' : equalValue ? 'close' : 'wrong', ...result }
  }

  if (typeof given !== 'number') return { grade: 'wrong', error: null, relError: null }
  const { value, precision, mode } = answer
  const result = errors(value, given)
  const abs = Math.abs(result.error)
  const unit = Math.pow(10, -precision)

  let outcome: Grade
  if (mode === 'exact') {
    if (abs <= EPS) outcome = 'right'
    else if (abs <= Math.max(0.05 * Math.abs(value), unit) + EPS) outcome = 'close'
    else outcome = 'wrong'
  } else if (abs <= 0.5 * unit + EPS) {
    outcome = 'right'
  } else if (abs <= 3 * unit + EPS) {
    outcome = 'close'
  } else {
    outcome = 'wrong'
  }
  return { grade: outcome, ...result }
}

const SAFE_INT = /^\d{1,9}$/

function positiveInt(digits: string): number | null {
  if (!SAFE_INT.test(digits)) return null
  const n = Number(digits)
  return n >= 1 ? n : null
}

/**
 * Parse typed input. Accepts `,` as decimal separator and `−` as minus.
 * Returns `null` for empty input and `{ error: 'invalid' }` for anything unparseable.
 * Radical kind accepts `6√2`, `6r2`, `6 sqrt 2`, `√72` (coefficient 1) and plain integers
 * (radicand 1).
 */
export function parseGiven(raw: string, kind: 'number' | 'radical'): Given | { error: 'invalid' } {
  const text = raw
    .trim()
    .replace(/\u2212/g, '-')
    .replace(/,/g, '.')
  if (text === '') return null
  const invalid = { error: 'invalid' } as const

  if (kind === 'number') {
    if (!/^-?\d+(\.\d+)?$/.test(text)) return invalid
    const value = Number(text)
    return value === 0 ? 0 : value
  }

  const plain = positiveInt(text)
  if (plain !== null) return { coeff: plain, radicand: 1 }
  const match = /^(\d*)\s*(?:√|sqrt|r)\s*(\d+)$/i.exec(text)
  if (!match) return invalid
  const coeff = match[1] === '' ? 1 : positiveInt(match[1] ?? '')
  const radicand = positiveInt(match[2] ?? '')
  if (coeff === null || radicand === null) return invalid
  return { coeff, radicand }
}

export function points(g: Grade): number {
  return g === 'right' ? 1 : g === 'close' ? 0.5 : 0
}

function median(values: number[]): number {
  if (values.length === 0) return 0
  // toSorted() needs lib ES2023; sort() is safe here because `values` is copied first.
  // oxlint-disable-next-line unicorn/no-array-sort
  const sorted = [...values].sort((a, b) => a - b)
  const mid = Math.floor(sorted.length / 2)
  const upper = sorted[mid] ?? 0
  if (sorted.length % 2 === 1) return upper
  return ((sorted[mid - 1] ?? 0) + upper) / 2
}

export function sessionScore(attempts: Pick<Attempt, 'grade' | 'timeMs'>[]): SessionScore {
  const total = attempts.length
  const sum = attempts.reduce((acc, a) => acc + points(a.grade), 0)
  const rights = attempts.filter((a) => a.grade === 'right')
  return {
    points: sum,
    total,
    percent: total === 0 ? 0 : Math.round((sum / total) * 1000) / 10,
    rightCount: rights.length,
    closeCount: attempts.filter((a) => a.grade === 'close').length,
    wrongCount: attempts.filter((a) => a.grade === 'wrong').length,
    medianMsRight: median(rights.map((a) => a.timeMs)),
  }
}

/** ≥ 8 problems and ≥ 90 % → raise one level; < 60 % → lower; otherwise stay (within 1–5). */
export function levelHint(percent: number, count: number, level: Level): LevelHint {
  if (count >= 8 && percent >= 90 && level < 5) {
    return { action: 'raise', level: (level + 1) as Level }
  }
  if (percent < 60 && level > 1) {
    return { action: 'lower', level: (level - 1) as Level }
  }
  return { action: 'stay', level }
}
