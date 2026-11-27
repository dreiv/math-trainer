# Rules for the coding model (read this first, every session)

You are implementing **Math Trainer** one stage at a time. The plan lives in `docs/plan/`.

## Workflow

0. **Preflight (once per session).** Run `node -v` and `pnpm -v` as two separate commands, and check that the
   `node_modules` folder exists. If any of this fails, do NOT try to repair the toolchain: write the exact error under
   "Questions" in `PROGRESS.md` and stop.
1. Open `PROGRESS.md`. Take the first unchecked item (a stage, or a sub-stage such as `01a`).
2. Read `docs/plan/00-overview.md` once, then ONLY the stage file and the spec files that stage lists under **Read**. Also skim `docs/plan/api-notes.md` (short, verified library usage). Do not read the whole `docs/` folder, and never read `docs/mental_arithmetic_guide.md` (everything you need from it is already in the specs).
3. Implement exactly what the stage lists under **Create**. Nothing extra. **Write each file as soon as you know what
   it contains**; do not plan every file before writing the first one. After each file, print one line: `done: <path>`.
4. Verify narrowest first: `pnpm exec vitest run <test file you just wrote>`, then `pnpm typecheck`, then `pnpm lint`.
   Run the full `pnpm check` once, at the end. Fix failures, within the limits of **Stop rules** below.
5. Tick the item in `PROGRESS.md`, then stop and report in 5 lines or fewer: files changed, tests added, anything you could not do.

## Stop rules (these override "fix until green")

- **Three strikes:** if the same error survives 3 fix attempts, stop. Write the command, the error and what you tried
  under "Questions" in `PROGRESS.md`, and end your turn. An honest stop is a good result; an endless loop is not.
- **Environment errors are not yours to fix** (`MODULE_NOT_FOUND`, missing `node_modules`, network or registry errors,
  wrong Node/pnpm version, lockfile problems). Never run `pnpm install`, never change `package.json`, the lockfile,
  or any config file to get a check to pass. Write it under "Questions" and stop.
- **Never run a command that does not exit by itself**: no `pnpm dev`, no `pnpm test:watch`, no `vitest` without `run`,
  no `vite` / `vite preview`. If a command shows no output for 2 minutes, treat it as hung: stop it and report.
- **Do not deliberate.** When two reasonable options exist, take the simpler one, add one line under "Decisions",
  and move on. Decide, write, run.
- One shell command per tool call. Do not chain with `&&` or `;`, and do not use Unix-only tools (`head`, `grep`,
  `ls -la`) because the shell may be PowerShell; use your file-view/search tools instead.

## Hard rules

- TypeScript strict. No `any`, no `// @ts-ignore`, no non-null `!` unless commented why.
- Vue 3 `<script setup lang="ts">`, Composition API only. Hash-mode router (GitHub Pages).
- **Use libraries before hand-rolling.** Already installed: `reka-ui` (headless UI), `@lucide/vue` (icons), `@vueuse/core` (timers, keys, storage), `valibot` (validation), `pure-rand` (seeded RNG), `ts-fsrs` (spaced repetition), `chart.js` + `vue-chartjs` (charts), `mathjs` (dev only: verifies generators in tests), Tailwind 4 (styling).
- **Tree-shaking:** import named members only, from the narrowest path. `import { Play } from '@lucide/vue'` (never `import * as`). `pure-rand` uses subpaths: `pure-rand/distribution/uniformInt`, `pure-rand/generator/xoroshiro128plus`. Register only the Chart.js parts you use. Never import `mathjs` from `src/` (non-test) code.
  **Exception:** Valibot is imported as `import * as v from 'valibot'` (its documented, tree-shakable form; the specs use `v.`).
- **Do not guess library APIs.** If `docs/plan/api-notes.md` does not cover it, search the package's `.d.ts` in
  `node_modules` for the one function name you need and read just that part. **Never open a whole `.d.ts`** (they are huge).
- **Do not upgrade TypeScript** (see `api-notes.md`).
- **Do not add dependencies** without writing the reason in `PROGRESS.md` under "Questions" and stopping.
- Pure logic (`src/domain/**`) has no Vue imports and has unit tests next to it (`*.test.ts`).
- Keep files under ~150 lines. Split when larger.
- Use `×`, `÷`, `−`, `√`, `∛` in displayed prompts; keep ASCII in `expr` fields.
- Accessibility: every interactive control has a visible label or `aria-label`; keyboard-only use must work; respect `prefers-reduced-motion`.
- Do not edit `docs/mental_arithmetic_guide.md`. Do not edit config files unless a stage says so.
- If a spec is ambiguous, choose the simplest reading, note it in `PROGRESS.md` under "Decisions", and continue.

## Commands

`pnpm check` (must pass before you finish) · `pnpm typecheck` · `pnpm lint` · `pnpm test` (runs once and exits)

Human-only (never run these yourself): `pnpm dev` · `pnpm test:watch` · `pnpm format` · `pnpm install`
