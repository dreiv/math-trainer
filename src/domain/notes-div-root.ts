import type { TechniqueId } from './techniques'
import type { TechniqueNotes } from './notes'

type Id = Extract<TechniqueId, `div.${string}` | `pct.${string}` | `root.${string}`>

export const NOTES_DIV_ROOT: Record<Id, TechniqueNotes> = {
  'div.missing-factor': {
    idea: 'Division asks which number multiplies the divisor to give the dividend: find it from a nearby multiple.',
    fits: 'You can name a nearby multiple of the divisor, like 24 × 40 = 960.',
    skip: 'The divisor is 5, 25 or 125: scaling to a power of ten is quicker.',
    trap: 'Stopping at the nearby multiple. Correct for the difference to get the real quotient.',
  },
  'div.remainder': {
    idea: 'N = d × q + r: take off the biggest multiple of d that fits, and what is left is the remainder.',
    fits: 'You need what is left over, not a decimal.',
    skip: 'You want the exact value: use a fraction or a decimal.',
    trap: 'Writing the remainder as a decimal. 27 remainder 1 is not 27.1; it is 27 + 1/37.',
  },
  'div.factor-divisor': {
    idea: 'Dividing by 24 is dividing by 8 and then by 3: split the divisor into smaller factors.',
    fits: 'The divisor has a neat factor pair, like 24 = 8 × 3.',
    skip: 'The divisor is prime, so it cannot be split.',
    trap: 'Adding the factors instead of multiplying. 24 = 8 × 3, not 8 + 3.',
  },
  'div.scale-ratio': {
    idea: 'Multiply both numbers by the same amount so the divisor becomes 10, 100 or 1000. The quotient does not change.',
    fits: 'The divisor is 5, 25, 50, 125 or 250.',
    skip: 'No neat multiplier reaches a power of ten, as with 13, 17 or 19.',
    trap: 'Scaling only one number. Both must be multiplied by the same amount.',
  },
  'div.decimal-scale': {
    idea: 'Move the decimal point the same number of places in both numbers until the divisor is whole.',
    fits: 'The divisor has decimals, like 0.24.',
    skip: 'Both numbers are already whole.',
    trap: 'Moving the point in only one number.',
  },
  'div.approx': {
    idea: 'Divide by a friendly number near the divisor, then nudge the answer for the small difference.',
    fits: 'The divisor is just above or below a friendly anchor, like 49 near 50.',
    skip: 'The divisor is far from any anchor: the nudge stops being small.',
    trap: 'Nudging the wrong way. A larger divisor makes the answer smaller.',
  },
  'pct.of': {
    idea: 'Build the percentage from pieces you can find by moving the point or halving: 10%, 5%, 1%.',
    fits: 'Most everyday percentages: 10% is a single move of the decimal point.',
    skip: 'An awkward percentage such as 17%: multiply by the decimal instead.',
    trap: 'Forgetting a piece. 35% needs the 5% as well as the three tens.',
  },
  'pct.change': {
    idea: 'Find the percentage of the amount first, then add it for an increase or take it off for a decrease.',
    fits: 'Prices, tips and discounts: any rise or fall by a percentage.',
    skip: 'Several changes in a row: multiply the factors instead of adding the percentages.',
    trap: 'Undoing a rise with the same fall. 20% up then 20% down leaves 1.2 × 0.8 = 0.96 of the start.',
  },
  'root.perfect': {
    idea: 'Bracket the root between two multiples of ten, use the last digit to narrow it, then check by squaring.',
    fits: 'The number is a perfect square.',
    skip: 'It is not a perfect square: estimate with a correction instead.',
    trap: 'Skipping the check. Two roots can end in the same digit as their squares (4 and 6 both give 6).',
  },
  'root.simplify': {
    idea: 'Pull the largest perfect square out of the root: √(36 × 2) = 6√2.',
    fits: 'The number has a square factor, like 72 or 180.',
    skip: 'No perfect square divides it: it is already simplified.',
    trap: 'Treating √(a + b) as √a + √b. √(9 + 16) = 5, not 7.',
  },
  'root.cube-perfect': {
    idea: 'The last digit of a cube fixes the last digit of its root, and the size of the cube fixes the tens.',
    fits: 'The number is a perfect cube.',
    skip: 'It is not a perfect cube: estimate with a correction instead.',
    trap: 'Not verifying. Cube your candidate to confirm it.',
  },
  'root.near-square': {
    idea: 'If N = a² + d with d small, then √N ≈ a + d/(2a).',
    fits: 'N is close to a square you know, within about half of a.',
    skip: 'N is far from a known square: add a Newton step or scale first.',
    trap: 'Dividing by a instead of by 2a.',
  },
  'root.scaled': {
    idea: 'Pull out a factor of 100: √(100N) = 10√N, then estimate the smaller root.',
    fits: 'A large number that is a small number times 100 or 10 000.',
    skip: 'No factor of 100 splits off.',
    trap: 'Treating √(100N) as 100√N. The root of 100 is 10.',
  },
  'root.newton': {
    idea: 'Average the estimate with N divided by the estimate: (x + N/x) ÷ 2. The error roughly squares each time.',
    fits: 'One correction is not accurate enough, because N is far from a².',
    skip: 'One correction already gives the digits you need.',
    trap: 'Forgetting to average. N/x alone lands on the other side of the root.',
  },
  'root.cube-estimate': {
    idea: 'Near a cube a³, the cube root of N is about a + (N − a³)/(3a²).',
    fits: 'N is close to a cube you know, like 130 near 125.',
    skip: 'N is far from a known cube.',
    trap: 'Dividing by 3a instead of by 3a².',
  },
}
