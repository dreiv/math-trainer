import { useStorage, type RemovableRef, type StorageLike } from '@vueuse/core'
import * as v from 'valibot'
import { ref } from 'vue'

export const STORAGE_KEYS = {
  settings: 'mt:v1:settings',
  sessions: 'mt:v1:sessions',
  cards: 'mt:v1:cards',
} as const

export const CORRUPT_PREFIX = 'mt:v1:corrupt:'
const MAX_BACKUPS = 3

/** True once a write to `localStorage` failed (storage full or blocked); the app shows a banner. */
export const storageFailed = ref(false)

function reportFailure(error: unknown): void {
  storageFailed.value = true
  console.error(error)
}

/** Keep only the newest backups, so repeated corruption cannot fill the storage quota. */
function pruneBackups(): void {
  const keys = Object.keys(localStorage).filter((key) => key.startsWith(CORRUPT_PREFIX))
  for (const key of keys.toSorted().slice(0, -MAX_BACKUPS)) localStorage.removeItem(key)
}

/** Keep an unreadable value under a `corrupt` key (so nothing is lost), then put the default back. */
function backupAndReset(key: string, raw: string, fallback: string): void {
  try {
    localStorage.setItem(`${CORRUPT_PREFIX}${Date.now()}`, raw)
    localStorage.setItem(key, fallback)
    pruneBackups()
  } catch (error) {
    // Storage is full or blocked: the in-memory default still works for this session.
    reportFailure(error)
  }
}

/**
 * `useLocalStorage` with a JSON serializer that checks every read against a Valibot schema.
 * A value that is not JSON, or does not match the schema, is copied to `mt:v1:corrupt:<timestamp>`
 * and the key is reset to `defaults()`. A failed write sets `storageFailed`.
 * `storage` is `localStorage` unless a test passes its own.
 */
export function useValidatedStorage<T>(
  key: string,
  schema: v.GenericSchema<unknown, T>,
  defaults: () => T,
  storage?: StorageLike,
): RemovableRef<T> {
  return useStorage<T>(key, defaults, storage, {
    writeDefaults: true,
    onError: reportFailure,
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
