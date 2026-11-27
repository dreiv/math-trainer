# Stage 02: RNG, generator framework, addition and subtraction

**Read:** `spec-problems.md` (intro, add and sub tables), `spec-data-model.md` (Problem).

**Create:**

- `src/domain/rng.ts` – thin helpers over `pure-rand` (subpath imports only):
  `makeRng(seed)`, `int(rng, min, max)` (inclusive), `pick(rng, array)`, `chance(rng, p)`, `shuffle(rng, array)`.
  Generators are stateful: calling `int` advances the rng.
- `src/domain/generators/types.ts` – `GeneratorContext { rng; level; decoy }`, `Generator`.
- `src/domain/generators/add.ts`, `sub.ts` – one exported generator per technique id.
- `src/domain/generators/index.ts` – `GENERATORS` registry (techniques not implemented yet map to a function that
  throws `not implemented`, so later stages only fill in blanks), and
  `generate(techniqueId, level, rng, id)` which sets `decoy` (p = 0.2 when level ≥ 2), builds the full `Problem`,
  and assigns `family`/`level`/`techniqueId`.
- Tests: `rng.test.ts` (same seed → same sequence; bounds inclusive) and `generators/addsub.test.ts`:
  for each add/sub technique × level 1–5 × 200 seeds assert that
  - the prompt contains the operands, `shortcutFits === !decoy`,
  - `answer.value` equals the arithmetic result computed independently in the test with plain numbers,
  - explanation has 2–4 non-empty steps,
  - the same seed gives the identical problem.

**Done when:** `pnpm check` is green. Do not import `mathjs` yet (stage 04).
