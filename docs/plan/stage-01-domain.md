# Stage 01: domain types, schemas, grading

**Read:** `spec-grading.md`, `spec-data-model.md` (types section only).

**Create:**

- `src/domain/techniques.ts` – `TECHNIQUES` array (id, family, title, minLevel, guideSection) for every id in `spec-problems.md`
  (`guideSection` values are in the table at the end of the techniques list in `spec-problems.md`);
  derive `TechniqueId` and `Family` types from it.
- `src/domain/types.ts` – `Grade`, `Answer`, `Problem`, `Attempt`, `Session`, `Settings`, `Level`.
- `src/domain/schemas.ts` – Valibot schemas for `Attempt`, `Session`, `Settings`, and the export file.
  Prefer `v.InferOutput` for the stored types.
- `src/domain/grading.ts` – `grade`, `parseGiven`, `points`, `sessionScore`, `levelHint` exactly as in the spec.
- `src/domain/format.ts` – `formatNumber(value, precision)` (fixed decimals, real minus `−`),
  `formatAnswer(answer)` (`"2496"`, `"7.07"`, `"6√2"`), `formatMs(ms)` (`"12.3 s"` / `"1:05"`).
- Tests: `grading.test.ts`, `format.test.ts`, `schemas.test.ts` (valid + invalid samples).

**Done when:** `pnpm check` is green and every grading branch listed in the spec is tested.
