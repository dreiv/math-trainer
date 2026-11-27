# Stage 06: session engine and Home view

**Read:** `spec-data-model.md` (Session generation), `spec-ui.md` (Home, Session phases).

**Create:**

- `src/stores/session.ts` – Pinia store, the single source of truth for a running session:
  state `session`, `problems: Problem[]`, `index`, `phase` (`'asking' | 'stopped' | 'revealed' | 'finished'`),
  `startedAtMs`, `frozenMs`, `given` (raw text).
  Actions: `start(settings)`, `resume()`, `stop(nowMs)`, `respond()` (parse, auto-grade, store pending attempt),
  `confirm(grade)` (finalise `Attempt`, call `cards.applyGrade`, persist session in `history`), `next()`,
  `quit()`. `finish()` sets `finishedAt` and returns the session id.
  The `plan` (technique id + seed per question, see `spec-data-model.md`) is built in `start()` and stored in the
  session; `problems` are regenerated from it, so `resume()` rebuilds the same problems and restarts the current one
  in phase `asking` (the timer starts over).
- `src/components/AppButton.vue`, `OptionGroup.vue`, `SwitchField.vue`, `ConfirmDialog.vue` (built on Reka UI).
- `src/views/HomeView.vue` as in the spec.
- Tests: `session.test.ts` – full flow with a fixed seed: start → stop → respond (typed correct answer ⇒ auto
  `right`) → confirm → … → finish; typed near miss ⇒ `close`; empty answer ⇒ `autoGrade` null and `confirm` required;
  invalid text keeps phase `stopped`; `quit` ends early; cards get updated per confirm; diagnostic mode yields 13.
  Home: mount test checks Start navigates to `session`.

**Done when:** `pnpm check` is green and you can start a session from Home (the Session view is still a stub).
