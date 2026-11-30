import { chain, withSkip, type Walkthrough } from '../flow'
import { CBRT, DIGITS, MINUS, SQRT, firstCorrection, newtonStep, side } from './root-util'

/** `√(a²)` found by bracketing it between tens and checking the last digit. */
export function perfectRootWalk(a: number): Walkthrough {
  const n = a * a
  const lo = Math.floor(a / 10) * 10
  const endings = DIGITS.filter((d) => (d * d) % 10 === n % 10).join(' or ')
  return {
    worked: [`${SQRT}${n}`, `= ${SQRT}(${a}²)`, `= ${a}`],
    flow: chain([
      `${SQRT}${n}`,
      `bracket with ${lo}² and ${lo + 10}²`,
      `between ${lo} and ${lo + 10}`,
      `${n} ends in ${n % 10}`,
      `the root ends in ${endings}`,
      `check ${a}² = ${n}`,
      `${a}`,
    ]),
  }
}

/** `√n` with `n = c² × r`: take the square out. */
export function simplifyWalk(c: number, r: number): Walkthrough {
  const n = c * c * r
  return {
    worked: [
      `${SQRT}${n}`,
      `= ${SQRT}(${c * c} × ${r})`,
      `= ${SQRT}${c * c} × ${SQRT}${r}`,
      `= ${c}${SQRT}${r}`,
    ],
    flow: chain([
      `${SQRT}${n}`,
      `largest square factor: ${c * c}`,
      `${SQRT}(${c * c} × ${r})`,
      `take ${SQRT}${c * c} = ${c} outside`,
      `${c}${SQRT}${r}`,
    ]),
  }
}

/** `√n` where no perfect square divides `n`; `why` says so. */
export function squareFreeWalk(n: number, factors: readonly number[], why: string): Walkthrough {
  return {
    worked: [`${SQRT}${n}`, `= ${SQRT}${factors.length === 1 ? n : `(${factors.join(' × ')})`}`],
    flow: withSkip(chain([`${SQRT}${n}`, 'nothing to take out', `${SQRT}${n}`]), why),
  }
}

/** `∛(a³)`. */
export function cubePerfectWalk(a: number): Walkthrough {
  const n = a ** 3
  const lo = Math.floor(a / 10) * 10
  const ending = DIGITS.find((d) => d ** 3 % 10 === n % 10)
  const worked = [`${CBRT}${n}`, `= ${CBRT}(${a}³)`, `= ${a}`]
  if (a < 10) {
    return {
      worked,
      flow: chain([`${CBRT}${n}`, 'recall the cube', `${a}³ = ${n}`, 'so', `${a}`]),
    }
  }
  return {
    worked,
    flow: chain([
      `${CBRT}${n}`,
      `bracket with ${lo}³ and ${lo + 10}³`,
      `between ${lo} and ${lo + 10}`,
      `${n} ends in ${n % 10}`,
      `the root ends in ${ending}`,
      `check ${a}³ = ${n}`,
      `${a}`,
    ]),
  }
}

/** `√(a² ± k)`: the first correction `a ± k/(2a)`, and a Newton step when `k` is large. */
export function nearSquareWalk(a: number, k: number, sign: 1 | -1, newton: boolean): Walkthrough {
  const n = a * a + sign * k
  const [op, x1] = [sign === 1 ? '+' : MINUS, firstCorrection(a, sign, k)]
  const x2 = newtonStep(x1, n)
  const value = Math.sqrt(n).toFixed(2)
  const first = `${a} ${op} ${k}/${2 * a}`
  return {
    worked: [
      `${SQRT}${n}`,
      `≈ ${first}`,
      `≈ ${x1.toFixed(3)}`,
      ...(newton ? [`≈ ${x2.toFixed(3)}`] : []),
      `≈ ${value}`,
    ],
    flow: chain([
      `${SQRT}${n}`,
      `nearest square ${a}² = ${a * a}: ${side(k, sign)}`,
      `${first} ≈ ${x1.toFixed(3)}`,
      ...(newton
        ? [
            'too far: one Newton step',
            `(${x1.toFixed(3)} + ${n}/${x1.toFixed(3)}) / 2 ≈ ${x2.toFixed(3)}`,
          ]
        : []),
      'round to 2 decimals',
      `≈ ${value}`,
    ]),
  }
}
