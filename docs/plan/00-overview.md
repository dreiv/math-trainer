# Overview

## Product

A trainer for the mental-calculation strategies in `docs/mental_arithmetic_guide.md` (addition, subtraction,
multiplication and squares, division, percent, roots and estimates). Challenging by design: problems are chosen so
that a good strategy beats brute force, and some are chosen so the tempting shortcut does **not** fit.

## Core loop (one problem)

1. **Asking** – prompt shown, timer running.
2. User presses **Stop** (button, Space or Enter). Timer freezes. Prompt stays visible.
3. **Stopped** – user may type an answer (number; or `a√b` for radical problems). Then presses **Respond**.
   Leaving it empty is allowed (pure Anki mode).
4. **Revealed** – show correct answer, intended method steps, time, and (if typed) the error and relative error.
   Show three grade buttons **Right / Close / Wrong**. If an answer was typed, the auto grade is pre-selected;
   the user can override. Confirm with **Next** (or press 1/2/3 then Enter).
5. After the last problem: **Results** (score, per-technique breakdown). The session is saved to history.

## Scoring

Right = 1, Close = 0.5, Wrong = 0. Session score = points / problems (percent). Details: `spec-grading.md`.

## Spaced repetition

Each **technique** (e.g. `mul.midpoint`) is one ts-fsrs card. Grade → rating: Right→Good, Close→Hard, Wrong→Again.
Mixed sessions pick due techniques first. Details: `spec-data-model.md`.

## Source layout

```
src/
  domain/            pure TS, no Vue, unit-tested
    types.ts  schemas.ts  grading.ts  format.ts  rng.ts
    generators/      one file per family + index.ts registry
    diagnostic.ts    fixed 13-problem baseline
    scheduler.ts     FSRS wrapper + technique picker
  stores/            Pinia: settings, history, cards, session
  components/        small presentational components (Reka UI inside)
  views/             Home, Session, Results, History
  router.ts  main.ts  App.vue  style.css
```

## Stages

| #   | File                           | Result                                  |
| --- | ------------------------------ | --------------------------------------- |
| 01  | `stage-01-domain.md`           | types, schemas, grading                 |
| 02  | `stage-02-add-sub.md`          | RNG, framework, add/sub generators      |
| 03  | `stage-03-mul-div-pct.md`      | mul/div/percent generators              |
| 04  | `stage-04-roots-diagnostic.md` | root generators, verification, baseline |
| 05  | `stage-05-storage-srs.md`      | storage, stores, picker                 |
| 06  | `stage-06-session-home.md`     | session engine, Home                    |
| 07  | `stage-07-session-ui.md`       | Session view                            |
| 08  | `stage-08-results.md`          | Results view                            |
| 09  | `stage-09-history.md`          | History, chart, export/import           |
| 10  | `stage-10-polish.md`           | a11y, README, deploy                    |

Specs: `spec-grading.md`, `spec-data-model.md`, `spec-problems.md`, `spec-ui.md`. Library usage notes: `api-notes.md`.
