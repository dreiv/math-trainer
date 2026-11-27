# Stage 10: polish, accessibility, README, deploy

**Read:** `spec-ui.md` (Accessibility checklist), `README.md`, `.github/workflows/deploy.yml`.

**Do:**

- Walk the accessibility checklist; fix gaps (focus rings, `aria-live`, labels, contrast in both themes).
- Header: dark-mode toggle with `useDark` + `useToggle`; persists.
- 404 route redirecting to Home; set document titles per route (`useTitle`).
- Check `pnpm build` output: main chunk should stay small; the Session/Results/History views and the chart are
  separate chunks. Note sizes in `PROGRESS.md`.
- Make sure `GITHUB_ACTIONS=true pnpm build` output references `/math-trainer/` paths.
- The actions in `.github/workflows/deploy.yml` were checked on 2026-11-27 (checkout v7, setup-node v7,
  configure-pages v6, upload-pages-artifact v5, deploy-pages v5); Dependabot keeps them current. Do not change them.
- Update `README.md` with a short feature list and screenshots placeholders (do not invent screenshots).
- Remove nothing from `docs/`.

**Done when:** `pnpm check` is green, `PROGRESS.md` is fully ticked, and a manual run covers Home → Session →
Results → History → export → import.
