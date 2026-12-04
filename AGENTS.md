# Math Trainer: agent guide

Anki-style mental-arithmetic trainer: Vue 3, Vite, TypeScript (strict), Pinia, Vue Router (hash mode, for GitHub Pages),
Reka UI, Tailwind 4, VueUse, Valibot, pure-rand, ts-fsrs, Chart.js, marked, Mermaid, vite-plugin-pwa. No backend; data lives in `localStorage`.
The techniques come from `docs/mental_arithmetic_guide.md`.

## Commands

- `pnpm check`: typecheck, lint, tests and build. Must pass before a change is done.
- `pnpm typecheck` · `pnpm lint` · `pnpm test` (runs once) · `pnpm format`
- `pnpm dev` and `pnpm test:watch` never exit; do not run them unattended.

## Layout

```
src/domain/       pure TypeScript, no Vue; unit tests sit next to the code
  generators/     one file group per technique family, registered in index.ts; `walk-*.ts` build each
                  problem's `walkthrough` (worked lines and a `Flow` graph) from the same numbers
src/stores/       Pinia: settings, history, cards, session
src/composables/  Vue composables: session keys and focus, history import/export
src/lib/          small browser helpers: file download, the bundled guide, Markdown, Mermaid, `flowToMermaid`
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
- `marked` and `mermaid` render the bundled guide and the app's own per-problem diagrams (`flowToMermaid`) only.
  `renderMarkdown` does not sanitize, so never pass it text a person typed or imported. Load Mermaid with a dynamic
  `import('mermaid')` so it stays in its own chunk.
- Keep `typescript` at `~6.0.3`: `vue-tsc` 3.3 crashes with TypeScript 7.
- Keep files under about 150 lines; split when larger.
- Displayed prompts use `×`, `÷`, `−`, `√`, `∛`; `expr` fields stay ASCII.
- Every interactive control has a visible label or `aria-label`, works from the keyboard, and respects
  `prefers-reduced-motion`.
- Each technique's `guideSection` in `src/domain/techniques.ts` must match a heading in the guide; update both together.
- The answer panel (Method, How it works, Diagram) is built from `Problem.walkthrough`, `NOTES` (one entry per technique in
  `src/domain/notes*.ts`) and the guide. A new technique needs all three; `walkthrough.test.ts` and `notes.test.ts` check
  that every technique, level and decoy has them and that the worked lines and the Mermaid source are valid.
- Build a `walkthrough` from the generator's parameters, never from its random draws, so the seeds and the
  explanation text of existing problems do not change.
- The app is a PWA (`vite-plugin-pwa`, configured in `vite.config.ts`). `pnpm build` generates the service worker and the
  manifest; neither exists under `pnpm dev`. Try them with `pnpm build && pnpm preview`.
- The whole build is precached, so every emitted file must stay under 2 MiB or the build fails. Raise
  `workbox.maximumFileSizeToCacheInBytes` only on purpose.
- Keep `registerType: 'prompt'`: `PwaBanner` offers Reload, and a silent reload would interrupt a timed problem.
- `workbox-window` is a direct dev dependency on purpose: under pnpm, `virtual:pwa-register` cannot resolve it from
  `vite-plugin-pwa`'s own dependencies and the build fails.
- The PNG icons in `public/` are renders of `public/favicon.svg`; the maskable and Apple ones are full-bleed, without the
  rounded corners. Render them again when the logo changes.
