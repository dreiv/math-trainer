# Progress

Tick a box only when `pnpm check` is green after that stage.

- [ ] 01 Domain types, schemas, grading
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

(Model: add one line per ambiguity you resolved.)

## Questions

(Model: add blocking questions or dependency requests here, then stop.)
