# Math Trainer

Anki-style mental-arithmetic trainer built from [`docs/mental_arithmetic_guide.md`](docs/mental_arithmetic_guide.md).
You get a problem, solve it in your head, press **Stop**, optionally type your answer, press **Respond**, see the
answer, the intended method and how far off you were, then grade yourself (right / close / wrong). Sessions end
with a score; everything is kept in a local history. Techniques come back on a spaced-repetition schedule.

Stack: Vue 3, Vite, TypeScript, Pinia, Vue Router (hash), Reka UI, Tailwind 4, VueUse, Valibot, pure-rand, ts-fsrs,
Chart.js. No backend; data lives in `localStorage`.

## Getting started (one-time, you do this, not the model)

```sh
corepack enable          # pnpm is pinned in package.json (packageManager)
pnpm install             # creates pnpm-lock.yaml: COMMIT IT (the deploy workflow uses --frozen-lockfile)
pnpm format              # normalises the generated markdown/config once
pnpm check               # should be green already (placeholder views + 1 router test)
git init && git add -A && git commit -m "chore: scaffold and implementation plan"
git branch -M main && git remote add origin https://github.com/dreiv/math-trainer.git && git push -u origin main
```

## Develop

```sh
pnpm dev
pnpm check   # typecheck + lint + tests + build
```

## Building it with a local model

The implementation is split into 10 small stages in `docs/plan/`. Start a **fresh chat/context per stage** and
give your agent this prompt (adapt the tool wording to your harness):

> Read `AGENTS.md`, then `PROGRESS.md`. Implement the first unchecked stage exactly as its stage file says,
> reading only the files it lists. Run `pnpm check` until green, tick the box, and report briefly.

Plan index: [`docs/plan/00-overview.md`](docs/plan/00-overview.md). Verified library usage the model should trust:
[`docs/plan/api-notes.md`](docs/plan/api-notes.md).

Tips for a small local model: one stage per fresh context; if it drifts, point it at the stage file and
`AGENTS.md` again; commit after every green stage so a bad stage is one `git reset --hard` away.

## Deploy

Pushing to `main` runs `.github/workflows/deploy.yml` (check, build, GitHub Pages). In the repo settings set
**Pages → Source: GitHub Actions**. Site: https://dreiv.github.io/math-trainer/
