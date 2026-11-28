import { useLocalStorage, type RemovableRef } from '@vueuse/core'
import * as v from 'valibot'

export const STORAGE_KEYS = {
  settings: 'mt:v1:settings',
  sessions: 'mt:v1:sessions',
  cards: 'mt:v1:cards',
} as const

export const CORRUPT_PREFIX = 'mt:v1:corrupt:'

/** Keep an unreadable value under a `corrupt` key (so nothing is lost), then put the default back. */
function backupAndReset(key: string, raw: string, fallback: string): void {
  try {
    localStorage.setItem(`${CORRUPT_PREFIX}${Date.now()}`, raw)
    localStorage.setItem(key, fallback)
  } catch {
    // Storage is full or blocked: the in-memory default still works for this session.
  }
}

/**
 * `useLocalStorage` with a JSON serializer that checks every read against a Valibot schema.
 * A value that is not JSON, or does not match the schema, is copied to `mt:v1:corrupt:<timestamp>`
 * and the key is reset to `defaults()`.
 */
export function useValidatedStorage<T>(
  key: string,
  schema: v.GenericSchema<unknown, T>,
  defaults: () => T,
): RemovableRef<T> {
  return useLocalStorage<T>(key, defaults, {
    writeDefaults: true,
    serializer: {
      read(raw) {
        try {
          return v.parse(schema, JSON.parse(raw))
        } catch {
          const fallback = defaults()
          backupAndReset(key, raw, JSON.stringify(fallback))
          return fallback
        }
      },
      write: (value) => JSON.stringify(value),
    },
  })
}
