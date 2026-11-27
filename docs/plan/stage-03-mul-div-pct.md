# Stage 03: multiplication, division, percent

**Read:** `spec-problems.md` (mul, div, pct tables).

**Create:** `src/domain/generators/mul.ts`, `div.ts`, `pct.ts`; register them in `generators/index.ts`.
Tests: `mul.test.ts`, `div.test.ts`, `pct.test.ts` with the same style as stage 02.

**Details that are easy to get wrong:**

- `mul.near-base`: for base 100 and factors `100 − x`, `100 − y`: answer = `(100 − x − y) × 100 + x × y`; if `x × y ≥ 100`
  the concatenation has a carry (that is the decoy case; explain the carry). Support factors above the base too
  (`104 × 107`: `+4`, `+7`).
- `mul.midpoint`: pick `m` and `d`, factors are `m − d` and `m + d`.
- `mul.square-near-base`: allowed bases/d per level in the spec; answer via plain `n * n`.
- `div.*` exact families: pick divisor and quotient first, multiply to get the dividend; for `div.scale-ratio` pick a
  dividend whose quotient has ≤ 3 decimals; compute on scaled integers to avoid float error and set `precision` to
  the decimals actually needed (0 if integer).
- `div.decimal-scale`: build from integers `q`, `d` then scale both by 10 or 100; never divide floats to produce the
  answer.
- `div.approx`: `estimate` mode, `precision` 1, `answer.value = Math.round(n / d × 10) / 10`.
- `pct.*`: reject and retry (max 10 tries) any pick whose result has more than 2 decimals.
- Decoys per the spec tables; set `shortcutFits = false`.
- Tests assert `answer` against an independent computation and check that exact-division problems have remainder 0.

**Done when:** `pnpm check` is green.
