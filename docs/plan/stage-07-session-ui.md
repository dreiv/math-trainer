# Stage 07: Session view

**Read:** `spec-ui.md` (components, phases, accessibility).

**Create / replace:**

- `src/components/TimerDisplay.vue`, `ProblemCard.vue`, `ExplanationPanel.vue`, `GradeButtons.vue`,
  `SessionProgress.vue`.
- `src/views/SessionView.vue` – wires the session store to the components, phase by phase.
  - Keyboard with `onKeyStroke` from VueUse (guard: ignore keys while typing in the input, except Enter).
  - After `finish()` navigate to `{ name: 'results', params: { id } }`.
  - If no session is active, redirect to Home.
  - Move focus to the primary control on each phase change (`nextTick` + template ref).
  - Show the correct answer with `formatAnswer`, the typed answer, the error (`formatNumber`), and the relative
    error as a percent when both exist.
- Tests (`@vue/test-utils`): renders prompt in `asking`; Stop → input visible; typing + Respond → reveals the answer and
  pre-selects the auto grade; Next disabled when no grade chosen; keyboard 1/2/3 pick grades.
  Use `vi.useFakeTimers()` for the timer; do not assert exact milliseconds.

**Done when:** `pnpm check` is green and a manual run (`pnpm dev`) completes a 5-question session.
