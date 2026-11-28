import { createEmptyCard, fsrs, generatorParameters, Rating, State, type Card } from 'ts-fsrs'
import type { Grade as FsrsGrade } from 'ts-fsrs'
import { chance, pick, type Rng } from './rng'
import { TECHNIQUES, type Family, type Level, type TechniqueId } from './techniques'
import type { Cards, Grade, SerializedCard } from './types'

/** Probability of picking a new technique when nothing is due. */
export const NEW_CHANCE = 0.4

/** Deterministic (no fuzz), so tests can name exact due times. */
export const createScheduler = () => fsrs(generatorParameters({ enable_fuzz: false }))

const scheduler = createScheduler()

const RATING: Record<Grade, FsrsGrade> = {
  right: Rating.Good,
  close: Rating.Hard,
  wrong: Rating.Again,
}

export function toCard(card: SerializedCard): Card {
  const { last_review: last, due, ...rest } = card
  return {
    ...rest,
    due: new Date(due),
    ...(last === undefined ? {} : { last_review: new Date(last) }),
  }
}

const CARD_STATE: Record<State, SerializedCard['state']> = {
  [State.New]: 0,
  [State.Learning]: 1,
  [State.Review]: 2,
  [State.Relearning]: 3,
}

export function fromCard(card: Card): SerializedCard {
  const { last_review: last, due, state, ...rest } = card
  return {
    ...rest,
    due: due.toISOString(),
    state: CARD_STATE[state],
    ...(last === undefined ? {} : { last_review: last.toISOString() }),
  }
}

/** Review `card` (or a new card when there is none yet) at `now`; the input is not changed. */
export function review(card: SerializedCard | undefined, grade: Grade, now: Date): SerializedCard {
  const current = card ? toCard(card) : createEmptyCard(now)
  return fromCard(scheduler.next(current, now, RATING[grade]).card)
}

export const isDue = (card: SerializedCard, now: Date): boolean =>
  new Date(card.due).getTime() <= now.getTime()

/** Technique ids a focus allows: everything, one technique, or a whole family. */
export function techniquesForFocus(focus: TechniqueId | Family | null): TechniqueId[] {
  return TECHNIQUES.filter((t) => focus === null || t.id === focus || t.family === focus).map(
    (t) => t.id,
  )
}

interface PickInput {
  cards: Cards
  /** Techniques the mode allows (see `techniquesForFocus`). */
  enabled: readonly TechniqueId[]
  level: Level
  now: Date
  rng: Rng
}

interface Dated {
  id: TechniqueId
  due: number
}

const earliest = (items: Dated[]): Dated | undefined =>
  items.reduce<Dated | undefined>((best, x) => (best && best.due <= x.due ? best : x), undefined)

/**
 * 1. candidates = enabled techniques whose `minLevel` is within the level (if none is, all enabled ones:
 *    a focus the user chose is served at any level);
 * 2. something due: the most overdue one;
 * 3. else a new technique with probability `NEW_CHANCE` (always when nothing has a card yet);
 * 4. else practise ahead: the earliest due.
 */
export function pickTechnique({ cards, enabled, level, now, rng }: PickInput): TechniqueId {
  const allowed = TECHNIQUES.filter((t) => enabled.includes(t.id))
  if (allowed.length === 0) throw new Error('pickTechnique: no technique is enabled')
  const atLevel = allowed.filter((t) => t.minLevel <= level)
  const ids = (atLevel.length > 0 ? atLevel : allowed).map((t) => t.id)

  const reviewed = ids.flatMap((id) => {
    const card = cards[id]
    return card ? [{ id, due: new Date(card.due).getTime() }] : []
  })
  const overdue = earliest(reviewed.filter((x) => x.due <= now.getTime()))
  if (overdue) return overdue.id

  const fresh = ids.filter((id) => !cards[id])
  if (fresh.length > 0 && (reviewed.length === 0 || chance(rng, NEW_CHANCE)))
    return pick(rng, fresh)
  return earliest(reviewed)?.id ?? pick(rng, ids)
}
