# Spec: problem families, techniques, generators

Levels 1–5 mainly raise **one thing at a time** (digits/magnitude first; then less obvious structure; then
precision). Every generator takes `{ rng, level, decoy }` and returns the problem body (see
`spec-data-model.md`). Registry: `GENERATORS: Record<TechniqueId, Generator>` in `generators/index.ts`.

**Decoys (important):** the framework passes `decoy = true` with probability 0.2 when `level ≥ 2`. A decoy keeps
the look of the technique but makes its shortcut inconvenient; set `shortcutFits: false` and make the
explanation end with the better fallback (usually partial products / place value). The guide says recognising when
**not** to use a method is part of expertise.

**Correctness rule:** compute `answer` from the operands with plain integer/decimal arithmetic, never from the
trick itself. Avoid float drift: do decimal arithmetic on scaled integers (`× 10^dp`) and divide once at the end.
Every generator must produce `expr` that `mathjs.evaluate(expr)` matches (stage 04 verifies all of them).

## Techniques

`minLevel` is the lowest level at which the picker may offer it. "Steps" = the explanation the generator writes
(2–4 strings built from the actual numbers).

### add

| id                     | min | Prompt shape                                                                       | Steps                             | Decoy                |
| ---------------------- | --- | ---------------------------------------------------------------------------------- | --------------------------------- | -------------------- |
| `add.place-value`      | 1   | a + b, 2-digit (L1) → 3-digit (L2) → 4-digit (L3+), with carries                   | add hundreds/tens/ones chunks     | –                    |
| `add.round-compensate` | 1   | one addend 1–3 below a multiple of 10 (L1), 100 (L2–3), 1000 (L4+): 49+37, 598+267 | round up, add, undo the change    | addend ends in 4–6   |
| `add.transfer`         | 2   | a + b with a = round − k (k ≤ 4), b arbitrary: 47+38 → move 3 from b               | move k from b to a so a is round  | no near-round addend |
| `add.complements-list` | 2   | 4–6 terms in which two or three pairs sum to 10 (L2) or 100 (L3+); shuffled        | pair complements, then the rest   | no complements       |
| `add.decimals`         | 3   | 1 dp (L3), 2 dp (L4–5): 3.7 + 4.8. `precision` = dp                                | same as integers at another scale | –                    |

### sub

| id                     | min | Prompt shape                                                          | Steps                                           | Decoy       |
| ---------------------- | --- | --------------------------------------------------------------------- | ----------------------------------------------- | ----------- |
| `sub.gap-count`        | 1   | a − b where the gap is < 25 (1204 − 1197); magnitude grows with level | count up from b to a                            | gap ≥ 200   |
| `sub.round-compensate` | 1   | subtrahend 1–3 below a round number: 724 − 398                        | subtract the round number, give back the excess | ends in 4–6 |
| `sub.equal-adjust`     | 2   | b = round − k, a arbitrary: 5003 − 2987                               | add k to both, subtract the round number        | –           |
| `sub.sequential`       | 1   | a − b, 3-digit (L1–2) → 4-digit (L3+), no structure                   | subtract chunks left to right                   | –           |
| `sub.negative`         | 3   | a < b: 38 − 75 (answer negative)                                      | reverse, subtract, attach the sign              | –           |

### mul

| id                     | min | Prompt shape                                                                 | Steps                                                                             | Decoy                        |
| ---------------------- | --- | ---------------------------------------------------------------------------- | --------------------------------------------------------------------------------- | ---------------------------- |
| `mul.convenient`       | 1   | n × 5/9/11 (L1), × 25/99 (L2), × 125 (L3+)                                   | ×5 = ×10 ÷ 2, ×9 = ×10 − n, ×11, ×25 = ×100 ÷ 4, ×99 = ×100 − n, ×125 = ×1000 ÷ 8 | –                            |
| `mul.partial-products` | 1   | 2×1 digits (L1), 3×1 (L2), 2×2 (L3+), no structure                           | split by place value, sum partial products                                        | –                            |
| `mul.near-round`       | 1   | n × (10^k ± d), d ≤ 3: 43 × 19, 76 × 99, 47 × 21                             | distribute around the round multiplier                                            | multiplier far from round    |
| `mul.double-halve`     | 2   | even a × b multiple of 5 or 25: 16 × 35                                      | halve one, double the other, until easy                                           | both odd                     |
| `mul.ends-in-5`        | 2   | (10n+5)²: 35², 65² (L2) up to 3 digits (L4+)                                 | n(n+1) then append 25                                                             | –                            |
| `mul.midpoint`         | 3   | (m − d)(m + d), m multiple of 5 or 10, d ≤ 5 (L3), larger m/d later: 48 × 52 | m² − d²                                                                           | asymmetric pair like 47 × 54 |
| `mul.square-near-base` | 3   | (b ± d)², b = 100 (L3), 50 (L4), 1000 (L5), d ≤ 6: 98², 103²                 | b² ± 2bd + d²                                                                     | d too large                  |
| `mul.near-base`        | 4   | two factors near 100 (or 1000 at L5): 97 × 94, 86 × 89, 104 × 107            | base ± deficits, cross-sum, product of deficits, check carries                    | cross product ≥ 100 (carry)  |

### div

| id                   | min | Prompt shape                                                                                 | Steps                                           | Decoy     |
| -------------------- | --- | -------------------------------------------------------------------------------------------- | ----------------------------------------------- | --------- |
| `div.missing-factor` | 1   | p ÷ d, exact integer; d 2–12 (L1), 12–25 (L2), up to 99 (L3+)                                | "what × d = p?" via a nearby multiple           | –         |
| `div.remainder`      | 2   | "Remainder of 487 ÷ 12" (answer = remainder)                                                 | largest multiple ≤ dividend, subtract           | –         |
| `div.factor-divisor` | 3   | p ÷ d, d = f₁ × f₂ (12, 15, 18, 24, 36, 45…), exact                                          | divide by f₁ then f₂                            | d prime   |
| `div.scale-ratio`    | 3   | n ÷ {5, 25, 50, 125, 250}, answer terminating decimal: 735 ÷ 25                              | scale both sides (×4 → 2940 ÷ 100)              | d like 17 |
| `div.decimal-scale`  | 4   | a ÷ b with decimals: 7.2 ÷ 0.24 = 30                                                         | scale both by 10^k, then integer division       | –         |
| `div.approx`         | 4   | "Estimate 1000 ÷ 24 (1 decimal)"; d within ±2 of a convenient value; `estimate`, precision 1 | compare with the convenient denominator, adjust | –         |

### pct

| id           | min | Prompt shape                                                                   | Steps                                       | Decoy |
| ------------ | --- | ------------------------------------------------------------------------------ | ------------------------------------------- | ----- |
| `pct.of`     | 1   | 10/20/25/50 % (L1); 5/15/30/40/75 % (L2); 12.5/35/45 % (L3+) of a clean amount | build from 10 % and 1 %, or halves/quarters | –     |
| `pct.change` | 3   | "240 increased by 15 %", "80 decreased by 25 %"                                | percent of the base, then add/subtract      | –     |

### root

| id                   | min | Prompt shape                                                              | Steps                                              | Decoy                  |
| -------------------- | --- | ------------------------------------------------------------------------- | -------------------------------------------------- | ---------------------- |
| `root.perfect`       | 1   | √196; squares to 15² (L1), 25² (L2)                                       | recall / bound between known squares               | –                      |
| `root.simplify`      | 3   | "Simplify √72" → `6√2`; kind `radical`; n = c²·r with r square-free       | extract the largest perfect-square factor          | n already square-free  |
| `root.cube-perfect`  | 3   | ∛1728 = 12; cubes to 12³ (L3), 20³ (L4+)                                  | recall / bound between known cubes                 | –                      |
| `root.near-square`   | 3   | "Estimate √50 (2 decimals)"; N = a² ± k, k ≤ a/2; `estimate`, precision 2 | a + (N − a²)/(2a)                                  | k too big for one step |
| `root.scaled`        | 4   | "Estimate √5000 (2 decimals)": N = m·100 or m·10000, m non-square 2–99    | √N = √m × 10 (or 100); then near-square            | –                      |
| `root.newton`        | 4   | N = a² + k with a/2 < k ≤ a; precision 2                                  | first correction, then one Newton step (x + N/x)/2 | –                      |
| `root.cube-estimate` | 5   | "Estimate ∛130 (2 decimals)"; N = a³ ± k, k ≤ a²/3                        | a + (N − a³)/(3a²)                                 | –                      |

## Guide sections (`guideSection` in `TECHNIQUES`)

Copy these strings exactly; they point into `docs/mental_arithmetic_guide.md` and are shown on the Results page.

| id                     | guideSection                       |
| ---------------------- | ---------------------------------- |
| `add.place-value`      | 5.1 Place-value decomposition      |
| `add.round-compensate` | 5.2 Compensation                   |
| `add.transfer`         | 5.3 Transfer                       |
| `add.complements-list` | 5.4 Group complements              |
| `add.decimals`         | 5.5 Decimals                       |
| `sub.sequential`       | 6.1 Sequential subtraction         |
| `sub.round-compensate` | 6.2 Round the subtrahend           |
| `sub.equal-adjust`     | 6.3 Equal adjustment               |
| `sub.gap-count`        | 6.4 Count up                       |
| `sub.negative`         | 6.5 Negative results               |
| `mul.partial-products` | 7.1 Distributivity                 |
| `mul.near-round`       | 7.2 Near a round multiplier        |
| `mul.double-halve`     | 7.3 Double and halve               |
| `mul.convenient`       | 7.4 Convenient multipliers         |
| `mul.midpoint`         | 7.5 Difference of squares          |
| `mul.square-near-base` | 7.6 Squaring near a base           |
| `mul.ends-in-5`        | 7.7 Numbers ending in five         |
| `mul.near-base`        | 7.8 Near-base multiplication       |
| `div.missing-factor`   | 8.1 Missing-factor division        |
| `div.factor-divisor`   | 8.3 Factor the divisor             |
| `div.scale-ratio`      | 8.4 Scale both sides               |
| `div.decimal-scale`    | 8.4 Scale both sides               |
| `div.remainder`        | 8.6 Quotient and remainder         |
| `div.approx`           | 8.8 Approximate division           |
| `pct.of`               | 8.9 Percentages                    |
| `pct.change`           | 8.9 Percentages                    |
| `root.simplify`        | 9.2 Simplify exact radicals        |
| `root.perfect`         | 9.3 Bound between known squares    |
| `root.near-square`     | 9.4 First correction near a square |
| `root.newton`          | 9.5 Newton's refinement            |
| `root.scaled`          | 9.6 Scale roots                    |
| `root.cube-perfect`    | 9.10 Perfect cubes                 |
| `root.cube-estimate`   | 9.9 Cube roots                     |

## Baseline diagnostic (`src/domain/diagnostic.ts`, copy exactly)

Fixed list, same `Problem` shape, `level` 1, ids `diag-1` … `diag-13`, `shortcutFits: true`.

| #   | prompt                     | expr        | answer                       | technique              |
| --- | -------------------------- | ----------- | ---------------------------- | ---------------------- |
| 1   | 48 + 37                    | `48+37`     | 85                           | `add.transfer`         |
| 2   | 598 + 267                  | `598+267`   | 865                          | `add.round-compensate` |
| 3   | 1003 − 786                 | `1003-786`  | 217                          | `sub.gap-count`        |
| 4   | 724 − 398                  | `724-398`   | 326                          | `sub.round-compensate` |
| 5   | 47 × 6                     | `47*6`      | 282                          | `mul.partial-products` |
| 6   | 48 × 52                    | `48*52`     | 2496                         | `mul.midpoint`         |
| 7   | 97 × 94                    | `97*94`     | 9118                         | `mul.near-base`        |
| 8   | 936 ÷ 24                   | `936/24`    | 39                           | `div.missing-factor`   |
| 9   | 735 ÷ 25                   | `735/25`    | 29.4 (precision 1)           | `div.scale-ratio`      |
| 10  | 7.2 ÷ 0.24                 | `7.2/0.24`  | 30                           | `div.decimal-scale`    |
| 11  | Simplify √72               | `sqrt(72)`  | 6√2 (radical)                | `root.simplify`        |
| 12  | Estimate √50 (2 decimals)  | `sqrt(50)`  | 7.07 (estimate, precision 2) | `root.near-square`     |
| 13  | Estimate ∛130 (2 decimals) | `cbrt(130)` | 5.07 (estimate, precision 2) | `root.cube-estimate`   |

Write a short `explanation` for each, in the style of the table above.
