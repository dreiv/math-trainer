# Spec: grading and scoring

## Types (put in `src/domain/types.ts`)

```ts
export type Grade = 'right' | 'close' | 'wrong'

export type Answer =
  | { kind: 'number'; value: number; precision: number; mode: 'exact' | 'estimate' }
  | { kind: 'radical'; coeff: number; radicand: number } // coeff√radicand, e.g. 6√2
```

`precision` = decimal places the user is expected to give (0 for integers, 2 for `7.07`).

## `grade(answer, given)` in `src/domain/grading.ts`

`given` is `number | { coeff: number; radicand: number } | null` (null = nothing typed).
Returns `null` when `given` is null (user self-grades). Otherwise returns
`{ grade: Grade; error: number | null; relError: number | null }`.

### number / exact

- `error = given − value`; `relError = |error| / |value|` (null when value is 0).
- **right**: `|error| ≤ 1e-9`.
- **close**: `|error| ≤ max(0.05 × |value|, 10^-precision)`.
- else **wrong**.

### number / estimate

- **right**: `|error| ≤ 0.5 × 10^-precision + 1e-9` (rounds to the same value).
- **close**: `|error| ≤ 3 × 10^-precision`.
- else **wrong**.

### radical (`coeff√radicand`)

- **right**: same `coeff` and `radicand` as the answer (fully simplified).
- **close**: not equal, but numeric value `coeff × sqrt(radicand)` within `1e-9` relative of the answer's
  (correct but not fully simplified, e.g. `2√18` for `6√2`).
- else **wrong**. `error`/`relError` are computed on the numeric values.

## Parsing typed input (`parseGiven(raw, kind)`)

- Trim. Accept `,` as decimal separator. Accept unicode minus `−`. Empty → `null`.
- number kind: must match `^-?\d+(\.\d+)?$` after normalising; otherwise return `{ error: 'invalid' }` (the UI shows
  a message and does not advance). Use a Valibot schema or a regex; no `eval`.
- radical kind: accept `6√2`, `6r2`, `6 sqrt 2`, `√72`-style `1√72`, and plain integers (radicand 1, e.g. `9` → 9√1).

## Points and session score

`points(grade)`: right 1, close 0.5, wrong 0.
`sessionScore(attempts)` → `{ points, total, percent, rightCount, closeCount, wrongCount, medianMsRight }`.
`percent` is `points / total × 100` rounded to 1 decimal; empty session → all zeros.

## Final grade

`finalGrade` is what the user confirms (they may override the auto grade). Store both: `autoGrade` (nullable) and
`grade`. `overridden = autoGrade !== null && autoGrade !== grade`.

## Level-up hint (used by Results)

If the session had ≥ 8 problems and `percent ≥ 90`, suggest raising **one** dimension: the next level. If
`percent < 60`, suggest staying or lowering. Otherwise stay. Pure function `levelHint(percent, count, level)`.
(From the guide: ~90–95% accuracy before adding difficulty.)

## Tests (grading.test.ts)

Cover each branch: exact right/close/wrong; the boundary at 5%; small-value floor (`value 6`, given 5 → close);
estimate boundaries for precision 2 (`7.07 right`, `7.1 close`, `7.0 wrong` for √50); radical right/close/wrong;
null given; parser accepts/rejects; `sessionScore` with mixed grades and an empty session.
