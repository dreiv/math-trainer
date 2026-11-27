# Stage 04: roots, estimates, verification suite, diagnostic

**Read:** `spec-problems.md` (root table, diagnostic table).

**Create:**

- `src/domain/generators/root.ts` – all `root.*` techniques.
  - `root.simplify`: choose square-free `r` ∈ {2,3,5,6,7,10,11,13,14,15} and `c`; `n = c² × r`; answer
    `{ kind: 'radical', coeff: c, radicand: r }`. Decoy: pick a square-free `n` (answer is `1√n`).
  - estimates: `answer.value` is the **true** root rounded to `precision` decimals (use `Math.sqrt` / `Math.cbrt`),
    `mode: 'estimate'`.
  - explanations must show the actual arithmetic of the first correction, e.g. for √50: `7² = 49`, `50 − 49 = 1`,
    `7 + 1/14 ≈ 7.07`.
- `src/domain/diagnostic.ts` – the 13 fixed problems from the spec, plus a `DIAGNOSTIC: Problem[]` export.
- Fill in `GENERATORS` for every technique; the "not implemented" stub must now be unused.
- `src/domain/generators/verify.test.ts` (the only place `mathjs` is imported):
  for **every** technique × levels from its `minLevel` to 5 × 100 seeds × both decoy values:
  - `evaluate(problem.expr)` (mathjs) equals `answer.value` within `0.5 × 10^-precision` for estimates and `1e-9`
    otherwise; for radicals compare `coeff × sqrt(radicand)` with `evaluate(expr)`;
  - `prompt`, `expr`, and `explanation` are non-empty; `expr` is ASCII;
  - no generator throws; the diagnostic list matches the spec table.
    Keep the run under ~5 seconds (reduce seeds if needed).

**Done when:** `pnpm check` is green; `verify.test.ts` covers all techniques in `TECHNIQUES` (assert
`Object.keys(GENERATORS)` equals the technique ids).
