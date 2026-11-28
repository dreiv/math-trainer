import * as v from 'valibot'
import { FAMILIES, TECHNIQUES } from './techniques'

const TECHNIQUE_IDS = TECHNIQUES.map((t) => t.id)

export const EXPORT_VERSION = 1

export const GradeSchema = v.picklist(['right', 'close', 'wrong'])
export const TechniqueIdSchema = v.picklist(TECHNIQUE_IDS)
export const FamilySchema = v.picklist(FAMILIES)

const LevelSchema = v.picklist([1, 2, 3, 4, 5])
const ModeSchema = v.picklist(['mixed', 'focus', 'diagnostic'])
const FocusSchema = v.nullable(v.union([TechniqueIdSchema, FamilySchema]))

export const AttemptSchema = v.object({
  problemId: v.string(),
  techniqueId: TechniqueIdSchema,
  family: FamilySchema,
  level: LevelSchema,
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
  level: LevelSchema,
  focus: FocusSchema,
  seed: v.number(),
  plan: v.array(v.object({ techniqueId: TechniqueIdSchema, seed: v.number() })),
  attempts: v.array(AttemptSchema),
  finishedAt: v.nullable(v.string()),
})

const SettingsShapeSchema = v.object({
  questionCount: v.picklist([5, 10, 20]),
  level: LevelSchema,
  mode: ModeSchema,
  focus: FocusSchema,
  showTechnique: v.boolean(),
})

/** Settings saved before `showHints` was renamed to `showTechnique` keep their value. */
function renameLegacyKeys(raw: unknown): unknown {
  if (typeof raw !== 'object' || raw === null) return raw
  if (!('showHints' in raw) || 'showTechnique' in raw) return raw
  const { showHints, ...rest } = raw
  return { ...rest, showTechnique: showHints }
}

export const SettingsSchema = v.pipe(
  v.unknown(),
  v.transform(renameLegacyKeys),
  SettingsShapeSchema,
)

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
  version: v.literal(EXPORT_VERSION),
  exportedAt: v.string(),
  sessions: v.array(SessionSchema),
  cards: CardsSchema,
})

export type ExportFile = v.InferOutput<typeof ExportFileSchema>
