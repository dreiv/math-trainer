import type { TechniqueId } from './techniques'
import type { TechniqueNotes } from './notes'

export const NOTES_MUL: Record<Extract<TechniqueId, `mul.${string}`>, TechniqueNotes> = {
  'mul.convenient': {
    idea: 'Multiply by a friendly power of ten, then fix the difference: halve it, take a quarter, or take one copy off or add one.',
    fits: 'The multiplier is 5, 9, 11, 25, 99 or 125.',
    skip: 'Other multipliers have no tidy partner: split by place value instead.',
    trap: 'Using the wrong partner. × 25 divides the hundreds by 4, not by 2.',
  },
  'mul.partial-products': {
    idea: 'Split one factor by place value, multiply each part, then add the pieces. This is distributivity.',
    fits: 'Any multiplication with no special shape: the dependable fallback.',
    skip: 'A factor is near a round number (19, 98) or one factor doubles to something friendly.',
    trap: 'Missing a part. Multiply every chunk, then add all the products.',
  },
  'mul.near-round': {
    idea: 'Write one factor as a round number plus or minus a little, multiply by the round number, then fix the small part.',
    fits: 'A factor is within a few of a round number, like 19, 98 or 304.',
    skip: 'No factor is near a round number: split by place value.',
    trap: 'Flipping the sign. A factor below the round number means subtracting the small product.',
  },
  'mul.double-halve': {
    idea: 'Halve one factor and double the other. The product stays the same, because (2a)(b/2) = ab.',
    fits: 'One factor is even and the other becomes friendly when doubled, like 25 → 50.',
    skip: 'Both factors are odd: halving leaves a fraction, and the "simpler" product is not simpler.',
    trap: 'Halving both numbers. One halves while the other doubles.',
  },
  'mul.ends-in-5': {
    idea: '(10n + 5)² = 100 × n × (n + 1) + 25, so multiply n by the next number and write 25 after it.',
    fits: 'Squaring a whole number that ends in 5.',
    skip: 'Any other number: the pattern needs the final 5.',
    trap: 'Multiplying n by n instead of by n + 1.',
  },
  'mul.midpoint': {
    idea: 'Two numbers the same distance from a midpoint multiply to the midpoint squared minus the distance squared.',
    fits: 'The midpoint is easy to square and the gap is small, as in 48 × 52.',
    skip: 'The numbers are not evenly spaced around a round number: 37 × 48 has midpoint 42.5.',
    trap: 'Forgetting to square the gap. Subtract d², not d.',
  },
  'mul.square-near-base': {
    idea: '(b ± d)² = b² ± 2bd + d²: the base squared, twice the base times the gap, and the gap squared.',
    fits: 'Squaring a number a few away from 50, 100 or 1000.',
    skip: 'The gap is large: the middle term and d² stop being easy.',
    trap: 'Forgetting the middle term 2bd.',
  },
  'mul.near-base': {
    idea: '(B + x)(B + y) = B(B + x + y) + xy: cross-add, multiply by the base, then add the product of the offsets.',
    fits: 'Both numbers are close to the same base and the offsets are small.',
    skip: 'The offsets are big: their product has more digits than the base has zeros.',
    trap: 'Gluing the two parts together as digits. When the offset product is too long, it carries.',
  },
}
