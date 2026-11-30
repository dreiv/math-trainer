import { graph, type NodeSpec, type Walkthrough } from '../flow'
import { shown } from './util'

const MINUS = '−'

/** A percentage built from parts, in tenths of a percent (100 = 10 %). */
const PLAN: Record<number, readonly number[]> = {
  5: [50],
  10: [100],
  12.5: [125],
  15: [100, 50],
  20: [100, 100],
  25: [250],
  30: [100, 100, 100],
  35: [100, 100, 100, 50],
  40: [100, 100, 100, 100],
  45: [100, 100, 100, 100, 50],
  50: [500],
  75: [500, 250],
}
const HOW: Record<number, string> = {
  50: 'half of 10%',
  100: 'a tenth: move the point',
  125: 'an eighth: halve three times',
  250: 'a quarter: halve twice',
  500: 'a half',
}

const label = (tenths: number) => `${tenths / 10}%`
const how = (tenths: number) => HOW[tenths] ?? ''

/** Steps for `p % of amount`; a value is `amount * tenths` in thousandths. */
export function percentSteps(amount: number, p: number): string[] {
  const parts = PLAN[p]
  if (!parts) throw new Error(`no plan for ${p}%`)
  const groups = new Map<number, number>()
  for (const t of parts) groups.set(t, (groups.get(t) ?? 0) + 1)
  const lines = [...groups].map(([t, count]) =>
    count === 1
      ? `${label(t)} = ${shown(amount * t, 3)}`
      : `${count} × ${label(t)} = ${count} × ${shown(amount * t, 3)} = ${shown(count * amount * t, 3)}`,
  )
  return [
    groups.size === 1 && label(parts[0] ?? 0) === `${p}%`
      ? `${p}% is ${HOW[parts[0] ?? 0]}.`
      : `Build ${p}% from ${[...groups.keys()].map((t) => `${label(t)} (${HOW[t]})`).join(' and ')}.`,
    `${lines.join('; ')}.`,
    ...(groups.size > 1 ? [`Total: ${shown(amount * Math.round(p * 10), 3)}.`] : []),
  ]
}

/** Worked chain and diagram for `p % of amount`; `up` also adds or takes the result off `amount`. */
export function percentWalk(amount: number, p: number, up: boolean | null): Walkthrough {
  const parts = PLAN[p] ?? []
  const groups = new Map<number, number>()
  for (const t of parts) groups.set(t, (groups.get(t) ?? 0) + 1)
  const total = amount * Math.round(p * 10)
  const [change, pieces] = [shown(total, 3), parts.map((t) => shown(amount * t, 3)).join(' + ')]
  const multi = groups.size > 1
  const values = [...groups].map(([t, count]) => shown(count * amount * t, 3))
  const start =
    up === null ? `${p}% of ${amount}` : `${amount} ${up ? 'increased' : 'decreased'} by ${p}%`
  const op = up ? '+' : MINUS
  const result = shown(up ? amount * 1000 + total : amount * 1000 - total, 3)
  const nodes: NodeSpec[] = [
    ['s', start, 'start'],
    ...(multi
      ? [...groups].map(([t, count], i): NodeSpec => [
          `g${i}`,
          `${count === 1 ? '' : `${count} × `}${label(t)} = ${values[i]}`,
        ])
      : []),
    ['c', multi ? `${values.join(' + ')} = ${change}` : change, up === null ? 'answer' : 'step'],
    ...(up === null ? [] : [['t', `${amount} ${op} ${change} = ${result}`, 'answer'] as NodeSpec]),
  ]
  const edges = multi
    ? [...groups.keys()].flatMap((t, i) => [
        ['s', `g${i}`, how(t)] as const,
        [`g${i}`, 'c'] as const,
      ])
    : [['s', 'c', how(parts[0] ?? 0)] as const]
  const worked =
    up === null
      ? [start, parts.length > 1 ? `= ${pieces}` : '', `= ${change}`]
      : [
          start,
          `= ${amount} ${op} ${parts.length > 1 ? `(${pieces})` : pieces}`,
          parts.length > 1 ? `= ${amount} ${op} ${change}` : '',
          `= ${result}`,
        ]
  return {
    worked: worked.filter(Boolean),
    flow: graph(nodes, up === null ? edges : [...edges, ['c', 't']]),
  }
}
