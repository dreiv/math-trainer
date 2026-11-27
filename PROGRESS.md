# Progress

Tick a box only when `pnpm check` is green after that stage.

- [x] 01a Techniques table + domain types
- [x] 01b Grading + formatting (with tests)
- [x] 01c Valibot schemas (with tests)
- [ ] 02 RNG + generator framework + addition/subtraction
- [ ] 03 Multiplication, division, percent generators
- [ ] 04 Radical/estimate generators + verification suite + diagnostic set
- [ ] 05 Storage, Pinia stores, spaced-repetition picker
- [ ] 06 Session engine + Home view
- [ ] 07 Session view (timer, phases, keyboard)
- [ ] 08 Results view
- [ ] 09 History view, chart, export/import
- [ ] 10 Polish, a11y, README, deploy

## Notes for the human

- Scaffold state: placeholder views, router, Tailwind, lint/format/test/build config. `pnpm check` is green on it
  (verified in an earlier session; re-run after `pnpm install`).
- Run `pnpm install` once and commit `pnpm-lock.yaml` before the first push (CI uses `--frozen-lockfile`).

## Decisions

- (plan) Sessions store a `plan` (technique id + seed per question) so Resume reproduces the same problems.
- (plan) `types.ts` holds hand-written interfaces exactly as in the specs; `schemas.ts` holds plain Valibot schemas;
  `schemas.test.ts` checks that parsed output is assignable to the interface (no `v.InferOutput` for the stored types).
- (01) `levelHint` returns `{ action: 'raise' | 'stay' | 'lower', level }`; `sessionScore().medianMsRight` is 0 when nothing was right.
- (01) `grade()` returns `wrong` with null errors when the given kind does not match the answer kind.
- (01) `formatAnswer` drops a radical coefficient or radicand of 1 (`√73`, `9`). Technique titles are our own wording.
- (01) `ExportFileSchema.cards` is `Record<string, unknown>` until stage 05 tightens it.

(Model: add one line per ambiguity you resolved.)

## Questions

(Model: add blocking questions or dependency requests here, then stop.)
