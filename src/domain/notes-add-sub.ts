import type { TechniqueId } from './techniques'
import type { TechniqueNotes } from './notes'

export const NOTES_ADD_SUB: Record<
  Extract<TechniqueId, `add.${string}` | `sub.${string}`>,
  TechniqueNotes
> = {
  'add.place-value': {
    idea: 'Split the second number into hundreds, tens and ones, then add the parts to the first number one at a time.',
    fits: 'No number is conveniently close to a round one: it is the general fallback.',
    skip: 'One number sits just under a round number: round and compensate is shorter.',
    trap: 'Dropping a part. Tick off the hundreds, the tens and the ones as you add them.',
  },
  'add.round-compensate': {
    idea: 'Round one number to something easy, add, then undo the change you made.',
    fits: 'One number is a hair under or over a round number, like 598 or 997.',
    skip: 'The correction is large or awkward: place-value addition is safer.',
    trap: 'Correcting the wrong way. After rounding up, the temporary answer is too big, so take the difference back off.',
  },
  'add.transfer': {
    idea: 'Move a small amount from one number to the other so that one becomes round. The total never changes.',
    fits: 'One addend is within a few of a round number.',
    skip: 'Neither number is near a round number, so a transfer saves nothing.',
    trap: 'Moving the amount the same way on both numbers. What one gains, the other must lose.',
  },
  'add.complements-list': {
    idea: 'Addition can be reordered and regrouped, so pair the numbers that make 10 or 100 first.',
    fits: 'A list of four or more numbers where some pairs make a round total.',
    skip: 'No two numbers pair up: a running total is simpler.',
    trap: 'Forgetting the numbers left over after pairing. Add them at the end.',
  },
  'add.decimals': {
    idea: 'Decimals are whole numbers at a different scale: add the tenths or hundredths, then put the point back.',
    fits: 'Both numbers are written to the same number of decimal places.',
    skip: 'One number is just under a whole number (2.96): round to it and take the small difference back.',
    trap: 'Mixing up the units. 2.96 is four hundredths below 3, not four tenths.',
  },
  'sub.gap-count': {
    idea: 'Subtraction is a distance: count up from the smaller number to the larger in easy jumps.',
    fits: 'The two numbers are close together, as in 1002 − 997.',
    skip: 'The numbers are far apart and the jumps would take longer than subtracting.',
    trap: 'Stopping at the round number. The last jump goes on to the larger number.',
  },
  'sub.round-compensate': {
    idea: 'Round the number you subtract, then give back the amount you took off too much.',
    fits: 'The number being subtracted is just under a round number, like 398 or 997.',
    skip: 'The correction is large or awkward: subtract by place value instead.',
    trap: 'Subtracting two too many and forgetting to add them back.',
  },
  'sub.equal-adjust': {
    idea: 'A difference does not change when you add the same amount to both numbers, so make the second one round.',
    fits: 'The number being subtracted is just under a round number.',
    skip: 'Carrying the extra amount onto the first number is awkward: count up or subtract by place value.',
    trap: 'Adding to one number and taking from the other. That changes the difference; only equal shifts are safe.',
  },
  'sub.sequential': {
    idea: 'Take the second number off in place-value chunks: hundreds, then tens, then ones.',
    fits: 'No shortcut applies: it is the general method and it avoids written borrowing.',
    skip: 'The numbers are close together or the second is just under a round number.',
    trap: 'Subtracting column by column. 52 − 38 is not 24 (smaller digit from larger); do 52 − 40 + 2 = 14.',
  },
  'sub.negative': {
    idea: 'When the second number is bigger, find the gap the other way round and attach a minus sign.',
    fits: 'The first number is smaller than the second.',
    skip: 'The first number is larger: subtract in the normal order.',
    trap: 'Losing the sign. 58 − 93 is −35, not 35.',
  },
}
