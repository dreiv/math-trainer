import { describe, expect, it } from 'vitest'
import { chance, makeRng } from './rng'
import {
  createScheduler,
  fromCard,
  isDue,
  NEW_CHANCE,
  pickTechnique,
  review,
  techniquesForFocus,
  toCard,
} from './scheduler'
import { TECHNIQUES, type Level, type TechniqueId } from './techniques'
import type { Cards, Grade, SerializedCard } from './types'
import { Rating } from 'ts-fsrs'

const NOW = new Date('2026-11-27T10:00:00.000Z')
const minutes = (card: SerializedCard) => (new Date(card.due).getTime() - NOW.getTime()) / 60_000

/** A reviewed card that is due at `due`, whatever its history. */
const dueAt = (due: string): SerializedCard => ({ ...review(undefined, 'right', NOW), due })

/** A seed whose first draw says "new technique" (or not), so tests do not depend on luck. */
function seedFor(wantNew: boolean): number {
  for (let seed = 0; seed < 1000; seed++)
    if (chance(makeRng(seed), NEW_CHANCE) === wantNew) return seed
  throw new Error('no seed found')
}

const A: TechniqueId = 'add.place-value'
const B: TechniqueId = 'add.round-compensate'
const C: TechniqueId = 'sub.gap-count'
const ENABLED = [A, B, C]
const pickWith = (cards: Cards, seed = 0, enabled: TechniqueId[] = ENABLED, level: Level = 3) =>
  pickTechnique({ cards, enabled, level, now: NOW, rng: makeRng(seed) })

describe('review', () => {
  it('maps right, close and wrong to Good, Hard and Again', () => {
    // A new card under the default learning steps: again 1 min, hard 5.5 min, good 10 min.
    expect(minutes(review(undefined, 'wrong', NOW))).toBe(1)
    expect(minutes(review(undefined, 'close', NOW))).toBe(5.5)
    expect(minutes(review(undefined, 'right', NOW))).toBe(10)
  })

  it('agrees with ts-fsrs for the same rating', () => {
    const reviewed = review(undefined, 'right', NOW)
    const later = new Date('2026-11-28T10:00:00.000Z')
    const direct = createScheduler().next(toCard(reviewed), later, Rating.Hard).card
    expect(review(reviewed, 'close', later)).toEqual(fromCard(direct))
  })

  it('starts a new card in the learning state with one rep', () => {
    const card = review(undefined, 'right', NOW)
    expect(card.state).toBe(1)
    expect(card.reps).toBe(1)
    expect(card.last_review).toBe(NOW.toISOString())
  })

  it('does not change its input and survives a JSON round trip', () => {
    const card = review(undefined, 'right', NOW)
    const copy = structuredClone(card)
    const next = review(card, 'right', new Date('2026-11-27T10:10:00.000Z'))
    expect(card).toEqual(copy)
    expect(JSON.parse(JSON.stringify(next))).toEqual(next)
    expect(next.reps).toBe(2)
  })

  it('isDue compares with now', () => {
    const card = dueAt('2026-11-27T10:00:00.000Z')
    expect(isDue(card, NOW)).toBe(true)
    expect(isDue(card, new Date('2026-11-27T09:59:59.000Z'))).toBe(false)
  })
})

describe('techniquesForFocus', () => {
  it('covers everything, one technique or one family', () => {
    expect(techniquesForFocus(null)).toHaveLength(TECHNIQUES.length)
    expect(techniquesForFocus('root.newton')).toEqual(['root.newton'])
    const mul = techniquesForFocus('mul')
    expect(mul.length).toBeGreaterThan(1)
    expect(mul.every((id) => id.startsWith('mul.'))).toBe(true)
  })
})

describe('pickTechnique', () => {
  it('takes the most overdue technique first, even when new ones exist', () => {
    const cards: Cards = {
      [A]: dueAt('2026-11-27T09:00:00.000Z'),
      [B]: dueAt('2026-11-26T10:00:00.000Z'),
    }
    for (const wantNew of [true, false]) expect(pickWith(cards, seedFor(wantNew))).toBe(B)
  })

  it('does not pick a card that is not due yet while something is due', () => {
    const cards: Cards = { [A]: dueAt('2026-12-01T00:00:00.000Z'), [B]: dueAt(NOW.toISOString()) }
    expect(pickWith(cards)).toBe(B)
  })

  it('with nothing due: a new technique when the draw says so, else the earliest due', () => {
    const cards: Cards = {
      [A]: dueAt('2026-12-05T00:00:00.000Z'),
      [B]: dueAt('2026-12-01T00:00:00.000Z'),
    }
    expect(pickWith(cards, seedFor(true))).toBe(C) // the only technique without a card
    expect(pickWith(cards, seedFor(false))).toBe(B) // practise ahead
  })

  it('picks a new technique with probability about 0.4', () => {
    const cards: Cards = {
      [A]: dueAt('2026-12-05T00:00:00.000Z'),
      [B]: dueAt('2026-12-01T00:00:00.000Z'),
    }
    let fresh = 0
    for (let seed = 0; seed < 1000; seed++) if (pickWith(cards, seed) === C) fresh++
    expect(fresh / 1000).toBeGreaterThan(0.34)
    expect(fresh / 1000).toBeLessThan(0.46)
  })

  it('practises ahead when every technique has a card and none is due', () => {
    const cards: Cards = {
      [A]: dueAt('2026-12-05T00:00:00.000Z'),
      [B]: dueAt('2026-12-01T00:00:00.000Z'),
      [C]: dueAt('2026-12-09T00:00:00.000Z'),
    }
    for (let seed = 0; seed < 20; seed++) expect(pickWith(cards, seed)).toBe(B)
  })

  it('picks only new techniques when there are no cards at all', () => {
    for (let seed = 0; seed < 50; seed++) expect(ENABLED).toContain(pickWith({}, seed))
  })

  it('only offers techniques whose minLevel is within the level', () => {
    const all = techniquesForFocus(null)
    for (let seed = 0; seed < 300; seed++) {
      const id = pickWith({}, seed, all, 1)
      expect(TECHNIQUES.find((t) => t.id === id)?.minLevel).toBe(1)
    }
  })

  it('a focus only offers its own techniques', () => {
    const mul = techniquesForFocus('mul')
    for (let seed = 0; seed < 100; seed++) expect(pickWith({}, seed, mul, 5)).toMatch(/^mul\./)
  })

  it('serves a focus technique even above the level', () => {
    expect(pickWith({}, 0, techniquesForFocus('root.cube-estimate'), 1)).toBe('root.cube-estimate')
  })

  it('throws when nothing is enabled', () => {
    expect(() => pickWith({}, 0, [])).toThrow('no technique')
  })
})

describe('grades are the only input to review', () => {
  it.each<Grade>(['right', 'close', 'wrong'])('%s gives a valid card', (grade) => {
    const card = review(undefined, grade, NOW)
    expect(new Date(card.due).getTime()).toBeGreaterThan(NOW.getTime())
  })
})
