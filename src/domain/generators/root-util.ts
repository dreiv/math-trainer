import type { Answer } from '../types'

export const MINUS = '−'
export const SQRT = '√'
export const CBRT = '∛'

/** The true root rounded to `precision` decimals: what the user is graded against. */
export function estimate(value: number, precision = 2): Answer {
  const factor = 10 ** precision
  return { kind: 'number', value: Math.round(value * factor) / factor, precision, mode: 'estimate' }
}

export const isSquare = (n: number) => Number.isInteger(Math.sqrt(n))

/** First correction for √(a² ± k): a ± k/(2a). */
export const firstCorrection = (a: number, sign: 1 | -1, k: number) => a + (sign * k) / (2 * a)

/** One Newton step for a square root: (x + n/x) / 2. */
export const newtonStep = (x: number, n: number) => (x + n / x) / 2

export const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]

/** "3 above" or "3 below": how far a number sits from the nearest square or cube. */
export const side = (k: number, sign: 1 | -1) => `${k} ${sign === 1 ? 'above' : 'below'}`

/** Prime factors with repetition, smallest first. */
export function primeFactors(n: number): number[] {
  const out: number[] = []
  let rest = n
  for (let p = 2; p * p <= rest; p++) {
    while (rest % p === 0) {
      out.push(p)
      rest /= p
    }
  }
  if (rest > 1) out.push(rest)
  return out
}

export const isSquareFree = (n: number) => primeFactors(n).every((p, i, all) => p !== all[i - 1])
