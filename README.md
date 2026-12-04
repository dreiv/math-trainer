# Math Trainer

Anki-style mental-arithmetic trainer built from [`docs/mental_arithmetic_guide.md`](docs/mental_arithmetic_guide.md).
You get a problem, solve it in your head, press **Stop**, optionally type your answer, press **Respond**, see the
answer, the intended method and how far off you were, then grade yourself (right / close / wrong). Sessions end
with a score; everything is kept in a local history. Techniques come back on a spaced-repetition schedule.

## Features

- Mixed, focus (one technique or family) and fixed 13-problem diagnostic sessions, at five difficulty levels.
- 33 techniques across addition, subtraction, multiplication, division, percent and roots. Some problems are decoys
  where the tempting shortcut does not fit, and the explanation says what to do instead.
- Timed loop: Stop, optional typed answer, reveal with the intended method, error and relative error, then grade.
- The reveal explains itself in three parts, all in the numbers of the problem you just did: **Method** (numbered
  steps, then the problem written out line by line), **How it works** (the idea, a second worked example with new
  numbers, when to use the method, when to skip it, the usual slip, and the guide section) and **Diagram** (a Mermaid
  flow of the path; the tempting shortcut of a decoy is drawn as a dashed dead end).
- Spaced repetition (FSRS) per technique decides what comes back and when.
- Results with score, median time, per-technique breakdown and, after a diagnostic, what to practise next.
- History with a score chart, per-technique table, JSON export/import and delete.
- Keyboard-first (Space/Enter, 1/2/3), light and dark themes, reduced-motion support.
- Installable as an app (PWA) and usable offline once it has loaded.

## Getting started

Requires Node 22.12 or newer and [pnpm](https://pnpm.io) (pinned in `package.json`, enabled through Corepack).

```sh
corepack enable
pnpm install
pnpm dev
```

## Scripts

| Command        | What it does                       |
| -------------- | ---------------------------------- |
| `pnpm dev`     | Start the dev server               |
| `pnpm check`   | Typecheck, lint, test and build    |
| `pnpm test`    | Run the unit tests once            |
| `pnpm build`   | Typecheck and build to `dist/`     |
| `pnpm preview` | Serve the production build locally |
| `pnpm format`  | Format the code base with Prettier |

## Stack

Vue 3, Vite, TypeScript, Pinia, Vue Router (hash mode), Reka UI, Tailwind 4, VueUse, Valibot, pure-rand, ts-fsrs,
Chart.js, vite-plugin-pwa. There is no backend: data lives in `localStorage`.

## Deploy

Pushing to `main` runs `.github/workflows/deploy.yml` (check, build, GitHub Pages). In the repository settings set
**Pages → Source: GitHub Actions**. Site: https://dreiv.github.io/math-trainer/

## Install and offline

The deployed site is a PWA. Open it in Chrome, Edge or Safari and choose **Install** (or **Add to Home Screen**); the
app then opens in its own window. The first visit caches the whole app, so it works offline afterwards. When a newer
version has been deployed, a banner offers **Reload**; nothing reloads until you say so.

The service worker exists only in the production build. To try it locally, run `pnpm build && pnpm preview`.
