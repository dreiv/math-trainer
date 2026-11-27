# Stage 01: domain types, schemas, grading

This stage is split into three sub-stages (`01a`, `01b`, `01c` in `PROGRESS.md`). Do **only the first unchecked one**,
then stop. Each sub-stage ends with `pnpm check` green.

## 01a: techniques table + domain types

**Read:** `spec-problems.md` (the technique tables and the "Guide sections" table at the end), `spec-grading.md`
(the "Types" section only), `spec-data-model.md` (up to and including "Settings").

**Create:**

- `src/domain/techniques.ts` – `TECHNIQUES` array (`as const`) of `{ id, family, title, minLevel, guideSection }` for
  every technique id in `spec-problems.md` (33 ids). `guideSection` strings are copied exactly from the "Guide sections"
  table. Derive `TechniqueId` and `Family` types from it. Also export `Level = 1 | 2 | 3 | 4 | 5`.
- `src/domain/types.ts` – hand-written interfaces/types exactly as in the specs: `Grade`, `Answer`, `Problem`,
  `Attempt`, `Session`, `Settings`. Import `TechniqueId`, `Family`, `Level` from `techniques.ts`.
- `src/domain/techniques.test.ts` – ids are unique; there are 33; each id starts with its `family` and a dot; every
  `guideSection` is non-empty; `minLevel` is 1–5.

**Done when:** `pnpm check` is green.

## 01b: grading and formatting

**Read:** `spec-grading.md` (all of it). Import types from `src/domain/types.ts`.

**Create:**

- `src/domain/grading.ts` – `grade`, `parseGiven`, `points`, `sessionScore`, `levelHint`, exactly as in the spec.
  Notes: compare every threshold as `<= limit + 1e-9` to avoid float drift; `levelHint(percent, count, level)` returns
  `{ action: 'raise' | 'stay' | 'lower'; level: Level }` (level clamped to 1–5; `percent < 60` means `'lower'`).
- `src/domain/format.ts` – `formatNumber(value, precision)` (fixed decimals, real minus `−`),
  `formatAnswer(answer)` (`"2496"`, `"7.07"`, `"6√2"`), `formatMs(ms)` (under 60 000 ms: one decimal and ` s`, e.g.
  `"12.3 s"`; otherwise `m:ss`, e.g. `"1:05"`).
- Tests: `grading.test.ts` (every branch listed under "Tests" in the spec) and `format.test.ts`.

**Done when:** `pnpm check` is green and every grading branch listed in the spec is tested.

## 01c: Valibot schemas

**Read:** `spec-data-model.md` (the `Attempt`/`Session`/`Settings` types and the "Storage" section, for the export
format), the Valibot section of `api-notes.md`, and `src/domain/types.ts`.

**Create:**

- `src/domain/schemas.ts` – plain Valibot schemas `AttemptSchema`, `SessionSchema`, `SettingsSchema`, `ExportFileSchema`
  (`{ app: 'math-trainer', version: 1, exportedAt, sessions, cards }`; model `cards` as `v.record(v.string(), v.unknown())`
  for now, stage 05 tightens it). Technique ids are validated with `v.picklist` built from `TECHNIQUES`.
- `src/domain/schemas.test.ts` – a valid and an invalid sample for each schema. In at least one test assign the parsed
  result to a variable typed with the hand-written interface (e.g. `const parsed: Attempt = v.parse(AttemptSchema, sample)`)
  so the compiler proves the schema and the interface agree.

**Done when:** `pnpm check` is green.
