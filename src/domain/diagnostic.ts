import { DIAGNOSTIC_WALKS } from './diagnostic-walks'
import { TECHNIQUES } from './techniques'
import type { Answer, Problem, TechniqueId } from './types'

const whole = (value: number): Answer => ({ kind: 'number', value, precision: 0, mode: 'exact' })
const estimate = (value: number): Answer => ({
  kind: 'number',
  value,
  precision: 2,
  mode: 'estimate',
})

interface Row {
  prompt: string
  expr: string
  answer: Answer
  techniqueId: TechniqueId
  explanation: string[]
}

const ROWS: Row[] = [
  {
    prompt: '48 + 37',
    expr: '48+37',
    answer: whole(85),
    techniqueId: 'add.transfer',
    explanation: ['Move 2 from 37 to 48 so that 48 becomes 50.', '50 + 35 = 85.'],
  },
  {
    prompt: '598 + 267',
    expr: '598+267',
    answer: whole(865),
    techniqueId: 'add.round-compensate',
    explanation: ['598 is 2 below 600: 600 + 267 = 867.', 'Give the 2 back: 867 − 2 = 865.'],
  },
  {
    prompt: '1003 − 786',
    expr: '1003-786',
    answer: whole(217),
    techniqueId: 'sub.gap-count',
    explanation: [
      'Count up from 786 to 1003.',
      '786 to 800 is 14, 800 to 1000 is 200, 1000 to 1003 is 3.',
      '14 + 200 + 3 = 217.',
    ],
  },
  {
    prompt: '724 − 398',
    expr: '724-398',
    answer: whole(326),
    techniqueId: 'sub.round-compensate',
    explanation: ['398 is 2 below 400: 724 − 400 = 324.', 'Give the 2 back: 324 + 2 = 326.'],
  },
  {
    prompt: '47 × 6',
    expr: '47*6',
    answer: whole(282),
    techniqueId: 'mul.partial-products',
    explanation: ['Split 47 = 40 + 7.', '40 × 6 = 240 and 7 × 6 = 42.', '240 + 42 = 282.'],
  },
  {
    prompt: '48 × 52',
    expr: '48*52',
    answer: whole(2496),
    techniqueId: 'mul.midpoint',
    explanation: ['48 and 52 sit 2 either side of 50.', '50² − 2² = 2500 − 4.', '= 2496.'],
  },
  {
    prompt: '97 × 94',
    expr: '97*94',
    answer: whole(9118),
    techniqueId: 'mul.near-base',
    explanation: [
      '97 = 100 − 3 and 94 = 100 − 6.',
      'Cross-subtract: 97 − 6 = 91, so 9100.',
      'Product of the deficits: 3 × 6 = 18, so 9100 + 18 = 9118.',
    ],
  },
  {
    prompt: '936 ÷ 24',
    expr: '936/24',
    answer: whole(39),
    techniqueId: 'div.missing-factor',
    explanation: ['24 × 40 = 960, which is 24 above 936.', 'So 936 = 24 × 40 − 24 × 1 = 24 × 39.'],
  },
  {
    prompt: '735 ÷ 25',
    expr: '735/25',
    answer: { kind: 'number', value: 29.4, precision: 1, mode: 'exact' },
    techniqueId: 'div.scale-ratio',
    explanation: ['Multiply both by 4: 735 × 4 = 2940 and 25 × 4 = 100.', '2940 ÷ 100 = 29.4.'],
  },
  {
    prompt: '7.2 ÷ 0.24',
    expr: '7.2/0.24',
    answer: whole(30),
    techniqueId: 'div.decimal-scale',
    explanation: ['Scale both by 100: 7.2 becomes 720 and 0.24 becomes 24.', '720 ÷ 24 = 30.'],
  },
  {
    prompt: 'Simplify √72',
    expr: 'sqrt(72)',
    answer: { kind: 'radical', coeff: 6, radicand: 2 },
    techniqueId: 'root.simplify',
    explanation: [
      'Find the largest perfect square that divides 72: 36 × 2 = 72.',
      '√36 = 6, so √72 = 6√2.',
    ],
  },
  {
    prompt: 'Estimate √50 (2 decimals)',
    expr: 'sqrt(50)',
    answer: estimate(7.07),
    techniqueId: 'root.near-square',
    explanation: ['7² = 49 is the nearest square.', '50 − 49 = 1.', '7 + 1/14 ≈ 7.07.'],
  },
  {
    prompt: 'Estimate ∛130 (2 decimals)',
    expr: 'cbrt(130)',
    answer: estimate(5.07),
    techniqueId: 'root.cube-estimate',
    explanation: [
      'Nearest cube: 5³ = 125.',
      '130 − 125 = 5, so 130 is 5 above 125.',
      '5 + 5/(3 × 5²) = 5 + 5/75 ≈ 5.07.',
    ],
  },
]

function walkthrough(id: TechniqueId): Problem['walkthrough'] {
  const walk = DIAGNOSTIC_WALKS[id]
  if (!walk) throw new Error(`no walkthrough for diagnostic technique: ${id}`)
  return walk
}

function family(id: TechniqueId): Problem['family'] {
  const technique = TECHNIQUES.find((t) => t.id === id)
  if (!technique) throw new Error(`unknown technique: ${id}`)
  return technique.family
}

/** The fixed 13-problem baseline: the same every time, level 1, the shortcut always fits. */
export const DIAGNOSTIC: Problem[] = ROWS.map((row, i) => ({
  id: `diag-${i + 1}`,
  ...row,
  family: family(row.techniqueId),
  walkthrough: walkthrough(row.techniqueId),
  level: 1,
  shortcutFits: true,
}))
