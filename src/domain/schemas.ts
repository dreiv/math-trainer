import * as v from 'valibot'
import { TECHNIQUES } from './techniques'

const TECHNIQUE_IDS = TECHNIQUES.map((t) => t.id)
const FAMILIES = [...new Set(TECHNIQUES.map((t) => t.family))]

export const GradeSchema = v.picklist(['right', 'close', 'wrong'])
export const TechniqueIdSchema = v.picklist(TECHNIQUE_IDS)
export const FamilySchema = v.picklist(FAMILIES)

const LevelNumberSchema = v.pipe(v.number(), v.integer(), v.minValue(1), v.maxValue(5))
const ModeSchema = v.picklist(['mixed', 'focus', 'diagnostic'])
const FocusSchema = v.nullable(v.union([TechniqueIdSchema, FamilySchema]))

export const AttemptSchema = v.object({
  problemId: v.string(),
  techniqueId: TechniqueIdSchema,
  family: FamilySchema,
  level: LevelNumberSchema,
  prompt: v.string(),
  correctText: v.string(),
  givenText: v.nullable(v.string()),
  timeMs: v.pipe(v.number(), v.minValue(0)),
  autoGrade: v.nullable(GradeSchema),
  grade: GradeSchema,
  error: v.nullable(v.number()),
  relError: v.nullable(v.number()),
})

export const SessionSchema = v.object({
  id: v.string(),
  startedAt: v.string(),
  mode: ModeSchema,
  level: LevelNumberSchema,
  focus: FocusSchema,
  seed: v.number(),
  plan: v.array(v.object({ techniqueId: TechniqueIdSchema, seed: v.number() })),
  attempts: v.array(AttemptSchema),
  finishedAt: v.nullable(v.string()),
})

export const SettingsSchema = v.object({
  questionCount: v.picklist([5, 10, 20]),
  level: v.picklist([1, 2, 3, 4, 5]),
  mode: ModeSchema,
  focus: FocusSchema,
  showHints: v.boolean(),
})

export const SerializedCardSchema = v.object({
  due: v.pipe(v.string(), v.isoTimestamp()),
  stability: v.number(),
  difficulty: v.number(),
  scheduled_days: v.number(),
  learning_steps: v.number(),
  reps: v.number(),
  lapses: v.number(),
  state: v.picklist([0, 1, 2, 3]),
  last_review: v.optional(v.pipe(v.string(), v.isoTimestamp())),
})

/** `optional` makes Valibot type the keys as optional: a technique without a card is simply absent. */
export const CardsSchema = v.record(TechniqueIdSchema, v.optional(SerializedCardSchema))

export const ExportFileSchema = v.object({
  app: v.literal('math-trainer'),
  version: v.literal(1),
  exportedAt: v.string(),
  sessions: v.array(SessionSchema),
  cards: CardsSchema,
})

export type ExportFile = v.InferOutput<typeof ExportFileSchema>
