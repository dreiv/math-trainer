import { defineStore } from 'pinia'
import * as v from 'valibot'
import { computed } from 'vue'
import { sessionScore } from '@/domain/grading'
import { SessionSchema } from '@/domain/schemas'
import type { Session } from '@/domain/types'
import { STORAGE_KEYS, useValidatedStorage } from './storage'

export const useHistoryStore = defineStore('history', () => {
  const sessions = useValidatedStorage<Session[]>(
    STORAGE_KEYS.sessions,
    v.array(SessionSchema),
    () => [],
  )

  const finished = computed(() => sessions.value.filter((s) => s.finishedAt !== null))

  /** Highest session score in percent over finished sessions, or null before the first one. */
  const bestScore = computed<number | null>(() =>
    finished.value.length === 0
      ? null
      : Math.max(...finished.value.map((s) => sessionScore(s.attempts).percent)),
  )

  function add(session: Session): void {
    sessions.value = [...sessions.value, session]
  }

  /** Replace the stored session with the same id. Returns false when there is none. */
  function update(session: Session): boolean {
    const index = sessions.value.findIndex((s) => s.id === session.id)
    if (index < 0) return false
    sessions.value = sessions.value.map((s, i) => (i === index ? session : s))
    return true
  }

  function replaceAll(next: Session[]): void {
    sessions.value = next
  }

  function remove(id: string): void {
    sessions.value = sessions.value.filter((s) => s.id !== id)
  }

  function clear(): void {
    sessions.value = []
  }

  return { sessions, finished, bestScore, add, update, replaceAll, remove, clear }
})
