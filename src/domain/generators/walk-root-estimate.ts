import { chain, type Walkthrough } from '../flow'
import { CBRT, MINUS, SQRT, firstCorrection, newtonStep, side } from './root-util'

/** `√(m × scale)` as `√m × root`, with `√m` estimated near the square `a²`. */
export function scaledRootWalk(
  m: number,
  scale: number,
  root: number,
  refine: boolean,
): Walkthrough {
  const n = m * scale
  const a = Math.round(Math.sqrt(m))
  const k = m - a * a
  const sign: 1 | -1 = k > 0 ? 1 : -1
  const x1 = firstCorrection(a, sign, Math.abs(k))
  const x = refine ? newtonStep(x1, m) : x1
  const value = Math.sqrt(n).toFixed(2)
  return {
    worked: [
      `${SQRT}${n}`,
      `= ${SQRT}(${m} × ${scale})`,
      `= ${SQRT}${m} × ${root}`,
      `≈ ${x.toFixed(3)} × ${root}`,
      `≈ ${value}`,
    ],
    flow: chain([
      `${SQRT}${n}`,
      `${n} = ${m} × ${scale}`,
      `${SQRT}${m} × ${root}`,
      `${SQRT}${m} is near ${a}² = ${a * a}${refine ? ', plus a Newton step' : ''}`,
      `${x.toFixed(3)} × ${root}`,
      'multiply',
      `≈ ${value}`,
    ]),
  }
}

/** `√(a² + k)` with a large `k`: the first correction, then one Newton step. */
export function newtonWalk(a: number, k: number): Walkthrough {
  const n = a * a + k
  const x1 = firstCorrection(a, 1, k)
  const x2 = newtonStep(x1, n)
  const value = Math.sqrt(n).toFixed(2)
  return {
    worked: [
      `${SQRT}${n}`,
      `≈ ${a} + ${k}/${2 * a}`,
      `≈ ${x1.toFixed(3)}`,
      `≈ ${x2.toFixed(3)}`,
      `≈ ${value}`,
    ],
    flow: chain([
      `${SQRT}${n}`,
      `${a}² = ${a * a} and ${n} ${MINUS} ${a * a} = ${k}`,
      `${a} + ${k}/${2 * a} ≈ ${x1.toFixed(3)}`,
      'one Newton step',
      `(${x1.toFixed(3)} + ${n}/${x1.toFixed(3)}) / 2 ≈ ${x2.toFixed(3)}`,
      'round to 2 decimals',
      `≈ ${value}`,
    ]),
  }
}

/** `∛(a³ ± k)`: the first correction `a ± k/(3a²)`. */
export function cubeEstimateWalk(a: number, k: number, sign: 1 | -1): Walkthrough {
  const [cube, op] = [a ** 3, sign === 1 ? '+' : MINUS]
  const n = cube + sign * k
  const x = a + (sign * k) / (3 * a * a)
  const value = Math.cbrt(n).toFixed(2)
  const first = `${a} ${op} ${k}/${3 * a * a}`
  return {
    worked: [`${CBRT}${n}`, `≈ ${first}`, `≈ ${x.toFixed(3)}`, `≈ ${value}`],
    flow: chain([
      `${CBRT}${n}`,
      `nearest cube ${a}³ = ${cube}: ${side(k, sign)}`,
      `${first} ≈ ${x.toFixed(3)}`,
      'round to 2 decimals',
      `≈ ${value}`,
    ]),
  }
}
