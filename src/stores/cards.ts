import { defineStore } from 'pinia'
import { CardsSchema } from '@/domain/schemas'
import { isDue, review } from '@/domain/scheduler'
import type { Cards, Grade, TechniqueId } from '@/domain/types'
import { STORAGE_KEYS, useValidatedStorage } from './storage'

export const useCardsStore = defineStore('cards', () => {
  const cards = useValidatedStorage<Cards>(STORAGE_KEYS.cards, CardsSchema, () => ({}))

  /** Review the technique's card (a new one if there is none) and store the result. */
  function applyGrade(techniqueId: TechniqueId, grade: Grade, now: Date): void {
    cards.value = { ...cards.value, [techniqueId]: review(cards.value[techniqueId], grade, now) }
  }

  /** Number of techniques with a card that is due at `now`. */
  function dueCount(now: Date): number {
    return Object.values(cards.value).filter((card) => card !== undefined && isDue(card, now))
      .length
  }

  function replaceAll(next: Cards): void {
    cards.value = next
  }

  function reset(): void {
    cards.value = {}
  }

  return { cards, applyGrade, dueCount, replaceAll, reset }
})
