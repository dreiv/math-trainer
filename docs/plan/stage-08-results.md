# Stage 08: Results view

**Read:** `spec-ui.md` (Results), `spec-grading.md` (sessionScore, levelHint).

**Create:** `src/views/ResultsView.vue`, `src/components/TechniqueBreakdown.vue`.

- Load the session by `route.params.id` from the history store; unknown id → message + link Home.
- Show: score percent (large), points / total, right/close/wrong counts, median time on right answers, the level
  hint sentence, per-technique table (attempts, right %, mean time on right), list of attempts (prompt, your answer,
  correct answer, time, grade icon + text, an "overridden" marker when `autoGrade ≠ grade`).
- Buttons: **Practice again** (same settings, new seed) and **History**.
- For the diagnostic mode add a section "What to practise": the three weakest techniques (lowest right %), each
  with its `guideSection` from `TECHNIQUES` (already filled in stage 01).
- Tests: mount with a seeded history store, assert score text, counts, and weakest-technique ordering.

**Done when:** `pnpm check` is green.
