/**
 * Single source of truth for technique ids. `TechniqueId` and `Family` are derived from this table.
 * `guideSection` points into `docs/mental_arithmetic_guide.md`. The Results page shows it, and the answer
 * panel shows that section of the guide (see `domain/guide.ts`).
 */
export const TECHNIQUES = [
  {
    id: 'add.place-value',
    family: 'add',
    title: 'Place-value addition',
    minLevel: 1,
    guideSection: '5.1 Place-value decomposition',
  },
  {
    id: 'add.round-compensate',
    family: 'add',
    title: 'Round and compensate (addition)',
    minLevel: 1,
    guideSection: '5.2 Compensation',
  },
  {
    id: 'add.transfer',
    family: 'add',
    title: 'Transfer between addends',
    minLevel: 2,
    guideSection: '5.3 Transfer',
  },
  {
    id: 'add.complements-list',
    family: 'add',
    title: 'Group complements',
    minLevel: 2,
    guideSection: '5.4 Group complements',
  },
  {
    id: 'add.decimals',
    family: 'add',
    title: 'Decimal addition',
    minLevel: 3,
    guideSection: '5.5 Decimals',
  },
  {
    id: 'sub.gap-count',
    family: 'sub',
    title: 'Count up the gap',
    minLevel: 1,
    guideSection: '6.4 Count up',
  },
  {
    id: 'sub.round-compensate',
    family: 'sub',
    title: 'Round the subtrahend',
    minLevel: 1,
    guideSection: '6.2 Round the subtrahend',
  },
  {
    id: 'sub.equal-adjust',
    family: 'sub',
    title: 'Equal adjustment',
    minLevel: 2,
    guideSection: '6.3 Equal adjustment',
  },
  {
    id: 'sub.sequential',
    family: 'sub',
    title: 'Sequential subtraction',
    minLevel: 1,
    guideSection: '6.1 Sequential subtraction',
  },
  {
    id: 'sub.negative',
    family: 'sub',
    title: 'Negative results',
    minLevel: 3,
    guideSection: '6.5 Negative results',
  },
  {
    id: 'mul.convenient',
    family: 'mul',
    title: 'Convenient multipliers',
    minLevel: 1,
    guideSection: '7.4 Convenient multipliers',
  },
  {
    id: 'mul.partial-products',
    family: 'mul',
    title: 'Partial products',
    minLevel: 1,
    guideSection: '7.1 Distributivity',
  },
  {
    id: 'mul.near-round',
    family: 'mul',
    title: 'Near a round multiplier',
    minLevel: 1,
    guideSection: '7.2 Near a round multiplier',
  },
  {
    id: 'mul.double-halve',
    family: 'mul',
    title: 'Double and halve',
    minLevel: 2,
    guideSection: '7.3 Double and halve',
  },
  {
    id: 'mul.ends-in-5',
    family: 'mul',
    title: 'Squares ending in 5',
    minLevel: 2,
    guideSection: '7.7 Numbers ending in five',
  },
  {
    id: 'mul.midpoint',
    family: 'mul',
    title: 'Difference of squares',
    minLevel: 3,
    guideSection: '7.5 Difference of squares',
  },
  {
    id: 'mul.square-near-base',
    family: 'mul',
    title: 'Squaring near a base',
    minLevel: 3,
    guideSection: '7.6 Squaring near a base',
  },
  {
    id: 'mul.near-base',
    family: 'mul',
    title: 'Near-base multiplication',
    minLevel: 4,
    guideSection: '7.8 Near-base multiplication',
  },
  {
    id: 'div.missing-factor',
    family: 'div',
    title: 'Missing-factor division',
    minLevel: 1,
    guideSection: '8.1 Missing-factor division',
  },
  {
    id: 'div.remainder',
    family: 'div',
    title: 'Quotient and remainder',
    minLevel: 2,
    guideSection: '8.6 Quotient and remainder',
  },
  {
    id: 'div.factor-divisor',
    family: 'div',
    title: 'Factor the divisor',
    minLevel: 3,
    guideSection: '8.3 Factor the divisor',
  },
  {
    id: 'div.scale-ratio',
    family: 'div',
    title: 'Scale both sides',
    minLevel: 3,
    guideSection: '8.4 Scale both sides',
  },
  {
    id: 'div.decimal-scale',
    family: 'div',
    title: 'Decimal scaling',
    minLevel: 4,
    guideSection: '8.4 Scale both sides',
  },
  {
    id: 'div.approx',
    family: 'div',
    title: 'Approximate division',
    minLevel: 4,
    guideSection: '8.8 Approximate division',
  },
  {
    id: 'pct.of',
    family: 'pct',
    title: 'Percent of an amount',
    minLevel: 1,
    guideSection: '8.9 Percentages',
  },
  {
    id: 'pct.change',
    family: 'pct',
    title: 'Percent change',
    minLevel: 3,
    guideSection: '8.9 Percentages',
  },
  {
    id: 'root.perfect',
    family: 'root',
    title: 'Perfect-square roots',
    minLevel: 1,
    guideSection: '9.3 Bound between known squares',
  },
  {
    id: 'root.simplify',
    family: 'root',
    title: 'Simplify radicals',
    minLevel: 3,
    guideSection: '9.2 Simplify exact radicals',
  },
  {
    id: 'root.cube-perfect',
    family: 'root',
    title: 'Perfect cubes',
    minLevel: 3,
    guideSection: '9.10 Perfect cubes',
  },
  {
    id: 'root.near-square',
    family: 'root',
    title: 'Square root near a square',
    minLevel: 3,
    guideSection: '9.4 First correction near a square',
  },
  {
    id: 'root.scaled',
    family: 'root',
    title: 'Scaled square roots',
    minLevel: 4,
    guideSection: '9.6 Scale roots',
  },
  {
    id: 'root.newton',
    family: 'root',
    title: 'Newton refinement',
    minLevel: 4,
    guideSection: "9.5 Newton's refinement",
  },
  {
    id: 'root.cube-estimate',
    family: 'root',
    title: 'Cube-root estimates',
    minLevel: 5,
    guideSection: '9.9 Cube roots',
  },
] as const

export type Technique = (typeof TECHNIQUES)[number]
export type TechniqueId = Technique['id']
export type Family = Technique['family']

/** Difficulty level, 1 (easiest) to 5. */
export type Level = 1 | 2 | 3 | 4 | 5

/** Every family, in the order the table first uses it. */
export const FAMILIES: readonly Family[] = [...new Set(TECHNIQUES.map((t) => t.family))]

export const FAMILY_LABELS: Record<Family, string> = {
  add: 'Addition',
  sub: 'Subtraction',
  mul: 'Multiplication',
  div: 'Division',
  pct: 'Percent',
  root: 'Roots',
}
