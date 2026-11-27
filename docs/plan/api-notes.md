# API notes (verified, trust these over memory)

These were checked against the pinned versions in an earlier session. Anything **not** listed here: read the
library's `.d.ts` under `node_modules/<pkg>/` instead of guessing the API.

Pinned majors: vue 3.5, vue-router 5, pinia 4, reka-ui 2.11, @vueuse/core 15, valibot 1.5, pure-rand 8.4,
ts-fsrs 6.0, chart.js 4.6 + vue-chartjs 5.3, @lucide/vue 1.81, tailwindcss 4.3, vite 8.4, vitest 5.1,
TypeScript **~6.0.3**.

## Toolchain

- **Do not upgrade TypeScript to 7.x.** `vue-tsc` 3.3.14 crashes with it (`ERR_PACKAGE_PATH_NOT_EXPORTED` for
  `typescript/lib/tsc`). Keep `typescript` at `~6.0.3`.
- Vitest is configured inside `vite.config.ts` (`import { defineConfig } from 'vitest/config'`), environment
  `happy-dom`, tests are `src/**/*.test.ts`.
- `GITHUB_ACTIONS=true pnpm exec vite build` rewrites asset URLs to `/math-trainer/...` (checked). Locally the base is `/`.

## pure-rand (seeded RNG, tree-shakable subpath imports)

```ts
import { uniformInt } from 'pure-rand/distribution/uniformInt'
import { xoroshiro128plus } from 'pure-rand/generator/xoroshiro128plus'

const rng = xoroshiro128plus(42) // seed is a number
uniformInt(rng, 1, 100) // inclusive bounds
```

Two generators made from the same seed and called the same number of times give identical sequences (checked).
`rng.test.ts` should also assert that consecutive calls on one generator are not all equal (proves it advances).

## ts-fsrs (spaced repetition)

```ts
import { createEmptyCard, fsrs, generatorParameters, Rating } from 'ts-fsrs'

const scheduler = fsrs(generatorParameters({ enable_fuzz: false }))
const card = createEmptyCard(new Date('2026-11-27T10:00:00Z'))
const result = scheduler.next(card, now, Rating.Good) // → { card, log }
result.card.due // Date
```

- `Rating` is `{ Manual: 0, Again: 1, Hard: 2, Good: 3, Easy: 4 }`. Only Again/Hard/Good/Easy are valid for `next`;
  map right → `Good`, close → `Hard`, wrong → `Again`.
- Checked example: a **new** card reviewed `Good` at 10:00 is due at 10:10 (+10 min) with `state === 1` (Learning).
  Handy for the scheduler test.
- Cards hold `Date` objects; store them as ISO strings and revive on read (`new Date(iso)`).

## reka-ui (all of these exist as named exports)

`ToggleGroupRoot`, `ToggleGroupItem`, `SwitchRoot`, `SwitchThumb`, `ProgressRoot`, `ProgressIndicator`,
`SliderRoot`, `TabsRoot`, `TabsList`, `TabsTrigger`, `TabsContent`, `DialogRoot`, `AlertDialogRoot`,
`CollapsibleRoot`, `CheckboxRoot`, `NumberFieldRoot`, `NumberFieldInput`, `RadioGroupRoot`, `RadioGroupItem`,
`Primitive`, `VisuallyHidden`.

Import them by name: `import { ToggleGroupRoot, ToggleGroupItem } from 'reka-ui'`. For the sub-parts of a component
(for example the dialog content, trigger, title, action and cancel parts), check `node_modules/reka-ui/dist/index.d.ts`
for the exact names before using them.

## @lucide/vue (icons, named imports only)

Confirmed present: `Play`, `Square`, `Check`, `X`, `History`, `RotateCcw`, `Timer`, `Trophy`, `Download`, `Upload`,
`Trash2`, `ArrowRight`.

```ts
import { Play } from '@lucide/vue'
```

## valibot (long-stable 1.x API; basics only)

```ts
import * as v from 'valibot'

const GradeSchema = v.picklist(['right', 'close', 'wrong'])
const AttemptSchema = v.object({
  problemId: v.string(),
  givenText: v.nullable(v.string()),
  timeMs: v.pipe(v.number(), v.minValue(0)),
  grade: GradeSchema,
})
const attempt = v.parse(AttemptSchema, data) // throws v.ValiError on invalid input
const result = v.safeParse(AttemptSchema, data) // { success: boolean, output, issues }
const attempts = v.array(AttemptSchema)
```

Also available: `v.literal`, `v.union`, `v.optional`, `v.record`, `v.boolean`, `v.integer`. For anything else, search the
`.d.ts` for that one name (do not open the whole file).

## Not yet verified (check the `.d.ts` first)

Pinia 4 setup-store details, `useLocalStorage` options in `@vueuse/core` 15, `vue-chartjs` `Line` props, Valibot 1.x
`v.parse` / `v.safeParse` / `v.InferOutput` usage, vue-router 5 typed routes. These are used by stages 05–09.
