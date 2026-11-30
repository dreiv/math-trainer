import type { Walkthrough } from './flow'
import type { Family, Level, TechniqueId } from './techniques'

export type { Family, Level, TechniqueId }

export type Grade = 'right' | 'close' | 'wrong'

export type Mode = 'mixed' | 'focus' | 'diagnostic'

export type Answer =
  | { kind: 'number'; value: number; precision: number; mode: 'exact' | 'estimate' }
  | { kind: 'radical'; coeff: number; radicand: number } // coeff√radicand, e.g. 6√2

/** A generated problem. Never stored: it is rebuilt from the session plan. */
export interface Problem {
  id: string // `${seed}-${index}`
  techniqueId: TechniqueId
  family: Family
  level: Level
  prompt: string // display text, uses × ÷ − √ ∛
  expr: string // ASCII, mathjs-evaluable, e.g. "48*52"
  answer: Answer
  explanation: string[] // 2–4 short steps of the intended method
  walkthrough: Walkthrough // the same method as a worked chain and a diagram
  shortcutFits: boolean // false = the tempting shortcut is inconvenient here
}

export interface Attempt {
  problemId: string
  techniqueId: TechniqueId
  family: Family
  level: Level
  prompt: string
  correctText: string // formatted answer, e.g. "2496" or "6√2"
  givenText: string | null // what the user typed, raw
  timeMs: number // Asking → Stop
  autoGrade: Grade | null
  grade: Grade
  error: number | null
  relError: number | null
}

export interface Session {
  id: string // crypto.randomUUID()
  startedAt: string // ISO
  mode: Mode
  level: Level // ignored for diagnostic
  focus: TechniqueId | Family | null
  seed: number
  plan: { techniqueId: TechniqueId; seed: number }[] // one entry per question, fixed at start
  attempts: Attempt[]
  finishedAt: string | null
}

export interface Settings {
  questionCount: 5 | 10 | 20
  level: Level
  mode: Mode
  focus: TechniqueId | Family | null
  showTechnique: boolean // show the technique title while asking
}

/** A ts-fsrs card with its dates as ISO strings, so it survives JSON. */
export interface SerializedCard {
  due: string
  stability: number
  difficulty: number
  scheduled_days: number
  learning_steps: number
  reps: number
  lapses: number
  state: 0 | 1 | 2 | 3 // ts-fsrs State: New, Learning, Review, Relearning
  last_review?: string
}

/** One card per technique; a technique with no card yet is new. */
export type Cards = Partial<Record<TechniqueId, SerializedCard>>
