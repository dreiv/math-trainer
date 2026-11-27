# Rules for the coding model (read this first, every session)

You are implementing **Math Trainer** one stage at a time. The plan lives in `docs/plan/`.

## Workflow

1. Open `PROGRESS.md`. Take the first unchecked stage.
2. Read `docs/plan/00-overview.md` once, then ONLY the stage file and the spec files that stage lists under **Read**. Also skim `docs/plan/api-notes.md` (short, verified library usage). Do not read the whole `docs/` folder, and never read `docs/mental_arithmetic_guide.md` (everything you need from it is already in the specs).
3. Implement exactly what the stage lists under **Create**. Nothing extra.
4. Run `pnpm check` (typecheck + lint + tests + build). Fix until it is green.
5. Tick the stage in `PROGRESS.md`, then stop and report in 5 lines or fewer: files changed, tests added, anything you could not do.

## Hard rules

- TypeScript strict. No `any`, no `// @ts-ignore`, no non-null `!` unless commented why.
- Vue 3 `<script setup lang="ts">`, Composition API only. Hash-mode router (GitHub Pages).
- **Use libraries before hand-rolling.** Already installed: `reka-ui` (headless UI), `@lucide/vue` (icons), `@vueuse/core` (timers, keys, storage), `valibot` (validation), `pure-rand` (seeded RNG), `ts-fsrs` (spaced repetition), `chart.js` + `vue-chartjs` (charts), `mathjs` (dev only: verifies generators in tests), Tailwind 4 (styling).
- **Tree-shaking:** import named members only, from the narrowest path. `import { Play } from '@lucide/vue'` (never `import * as`). `pure-rand` uses subpaths: `pure-rand/distribution/uniformInt`, `pure-rand/generator/xoroshiro128plus`. Register only the Chart.js parts you use. Never import `mathjs` from `src/` (non-test) code.
- **Do not guess library APIs.** If `docs/plan/api-notes.md` does not cover it, open the package's `.d.ts` in `node_modules` first.
- **Do not upgrade TypeScript** (see `api-notes.md`).
- **Do not add dependencies** without writing the reason in `PROGRESS.md` under "Questions" and stopping.
- Pure logic (`src/domain/**`) has no Vue imports and has unit tests next to it (`*.test.ts`).
- Keep files under ~150 lines. Split when larger.
- Use `×`, `÷`, `−`, `√`, `∛` in displayed prompts; keep ASCII in `expr` fields.
- Accessibility: every interactive control has a visible label or `aria-label`; keyboard-only use must work; respect `prefers-reduced-motion`.
- Do not edit `docs/mental_arithmetic_guide.md`. Do not edit config files unless a stage says so.
- If a spec is ambiguous, choose the simplest reading, note it in `PROGRESS.md` under "Decisions", and continue.

## Commands

`pnpm dev` · `pnpm check` (must pass before you finish) · `pnpm test:watch` · `pnpm format`
