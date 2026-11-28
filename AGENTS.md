# Math Trainer: agent guide

Anki-style mental-arithmetic trainer: Vue 3, Vite, TypeScript (strict), Pinia, Vue Router (hash mode, for GitHub Pages),
Reka UI, Tailwind 4, VueUse, Valibot, pure-rand, ts-fsrs, Chart.js, marked, Mermaid. No backend; data lives in `localStorage`.
The techniques come from `docs/mental_arithmetic_guide.md`.

## Commands

- `pnpm check`: typecheck, lint, tests and build. Must pass before a change is done.
- `pnpm typecheck` · `pnpm lint` · `pnpm test` (runs once) · `pnpm format`
- `pnpm dev` and `pnpm test:watch` never exit; do not run them unattended.

## Layout

```
src/domain/       pure TypeScript, no Vue; unit tests sit next to the code
  generators/     one file group per technique family, registered in index.ts
src/stores/       Pinia: settings, history, cards, session
src/composables/  Vue composables: session keys and focus, history import/export
src/lib/          small browser helpers: file download, the bundled guide, Markdown, Mermaid
src/components/   small presentational components
src/views/        Home, Session, Results, History
```

## Conventions

- No `any`, no `@ts-ignore`, no non-null `!` without a comment saying why.
- `<script setup lang="ts">` and the Composition API only.
- Prefer the installed libraries to hand-rolled code. Add a dependency only when none of them fits.
- Import named members from the narrowest path (`import { Play } from '@lucide/vue'`, never `import * as`).
  `pure-rand` uses subpaths (`pure-rand/distribution/uniformInt`). Valibot is the exception: `import * as v from 'valibot'`.
- `mathjs` is a dev dependency used only in tests; never import it from application code.
- `marked` and `mermaid` render the bundled guide only. `renderMarkdown` does not sanitize, so never pass it text a
  person typed or imported. Load Mermaid with a dynamic `import('mermaid')` so it stays in its own chunk.
- Keep `typescript` at `~6.0.3`: `vue-tsc` 3.3 crashes with TypeScript 7.
- Keep files under about 150 lines; split when larger.
- Displayed prompts use `×`, `÷`, `−`, `√`, `∛`; `expr` fields stay ASCII.
- Every interactive control has a visible label or `aria-label`, works from the keyboard, and respects
  `prefers-reduced-motion`.
- Each technique's `guideSection` in `src/domain/techniques.ts` must match a heading in the guide; update both together.
