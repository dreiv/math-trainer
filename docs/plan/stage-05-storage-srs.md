# Stage 05: storage, stores, spaced-repetition picker

**Read:** `spec-data-model.md` (Settings, Storage, Spaced repetition, Session generation).

**Create:**

- `src/domain/scheduler.ts` – `createScheduler()`, `review(card, grade, now)`, `pickTechnique(...)` as specified.
  Pure, no Vue, no storage.
- `src/stores/storage.ts` – Valibot-validated `useLocalStorage` helper with corruption backup.
- `src/stores/settings.ts`, `history.ts`, `cards.ts` (Pinia setup stores):
  - `settings`: reactive settings with defaults.
  - `history`: `sessions` ref, `add/update(session)`, `remove(id)`, `clear()`, getters `finished`, `bestScore`.
  - `cards`: `cards` ref, `applyGrade(techniqueId, grade, now)`, `dueCount(now)`, `reset()`.
- Tests: `scheduler.test.ts` (fixed `now`; due-first, new-vs-review with a stub rng, focus filter, mapping
  right/close/wrong → Good/Hard/Again), `stores.test.ts` using `setActivePinia(createPinia())` and happy-dom
  `localStorage` (round trip; corrupt value is backed up and reset).

**Done when:** `pnpm check` is green. No UI yet.
