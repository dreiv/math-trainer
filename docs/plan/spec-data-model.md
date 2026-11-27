# Spec: data model, storage, spaced repetition

## Technique ids and families

`Family = 'add' | 'sub' | 'mul' | 'div' | 'pct' | 'root'`.
`TechniqueId` is a string literal union of the ids in `spec-problems.md` (single source of truth:
`src/domain/techniques.ts` exports a `TECHNIQUES` array of `{ id, family, title, minLevel }`; derive the type from it
with `as const`).

## Problem (generated, not stored)

```ts
export interface Problem {
  id: string // `${seed}-${index}` (seed = the per-problem seed from the plan)
  techniqueId: TechniqueId
  family: Family
  level: 1 | 2 | 3 | 4 | 5
  prompt: string // display text, uses × ÷ − √ ∛
  expr: string // ASCII, mathjs-evaluable, e.g. "48*52"; for estimates e.g. "sqrt(50)"
  answer: Answer
  explanation: string[] // 2–4 short steps of the intended method
  shortcutFits: boolean // false = tempting shortcut is inconvenient here; explanation says what to do instead
}
```

## Attempt and Session (stored)

```ts
export interface Attempt {
  problemId: string
  techniqueId: TechniqueId
  family: Family
  level: number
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
  mode: 'mixed' | 'focus' | 'diagnostic'
  level: number // 1–5, ignored for diagnostic
  focus: TechniqueId | Family | null
  seed: number
  plan: { techniqueId: TechniqueId; seed: number }[] // one entry per question, fixed at start
  attempts: Attempt[]
  finishedAt: string | null
}
```

## Settings

```ts
{
  questionCount: 5 | 10 | 20
  level: 1 | 2 | 3 | 4 | 5
  mode: 'mixed' | 'focus' | 'diagnostic'
  focus: TechniqueId | Family | null
  showHints: boolean
}
```

Defaults: 10, level 1, mixed, null, false (`showHints` shows the technique title during Asking when true).

## Storage (in `src/stores/storage.ts`)

- Use `useLocalStorage` from `@vueuse/core` with `serializer` set to JSON and a Valibot parse on read.
- Keys: `mt:v1:settings`, `mt:v1:sessions`, `mt:v1:cards`.
- On parse failure: copy the raw string to `mt:v1:corrupt:<timestamp>` and reset that key to its default.
- Valibot schemas live in `src/domain/schemas.ts` and mirror the types above (`v.InferOutput` is acceptable instead of
  hand-written interfaces — pick one and keep it consistent).
- Export format: `{ app: 'math-trainer', version: 1, exportedAt, sessions, cards }`. Import validates with Valibot,
  merges sessions by `id` (existing wins), replaces cards only if the user confirms.

## Spaced repetition (`src/domain/scheduler.ts`)

- One ts-fsrs card per technique, stored as `Record<TechniqueId, SerializedCard>` (dates as ISO strings).
- Create the scheduler once: `fsrs(generatorParameters({ enable_fuzz: false }))` (deterministic, testable).
- `review(card, grade, now)`: map right→`Rating.Good`, close→`Rating.Hard`, wrong→`Rating.Again`; use
  `scheduler.next(card, now, rating)` and keep `.card`.
- `pickTechnique({ cards, enabled, level, now, rng })`:
  1. Candidates = techniques with `minLevel ≤ level` and (in focus mode) matching the focus.
  2. **Due** = card exists and `due ≤ now`. If any due: pick the one most overdue.
  3. Else pick a **new** technique (no card) with probability 0.4 if any exist (random via rng).
  4. Else pick the candidate with the earliest `due` (practice ahead).
- Update cards when a session is **confirmed per problem** (not only at the end).
- Tests with fixed dates: due-first, new-vs-review, focus filter, grade→rating mapping.

## Session generation

`startSession(settings)` creates a session `seed` (`Date.now() % 2**31`), then builds the **`plan`** up front: for each
question pick a technique (with `pickTechnique`) and give it its own seed (`(seed + index * 7919) % 2**31`).
Problems are then produced from the plan: `generate(entry.techniqueId, level, makeRng(entry.seed), id)`.
Because the plan is stored in the session, **Resume reproduces identical problems** even though the card schedule
changes after every answer. Never repeat the exact same `expr` within a session: if a generated `expr` was already
used, retry up to 5 times with `entry.seed + 1, +2, …` and store the seed that worked in the plan.
Diagnostic mode skips the plan picking: `plan` lists the 13 diagnostic technique ids with seed 0, and problems come
from the fixed list in `src/domain/diagnostic.ts`.
