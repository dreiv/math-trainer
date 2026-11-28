import type { StorageLike } from '@vueuse/core'
import { createPinia, setActivePinia } from 'pinia'
import * as v from 'valibot'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import { useSettingsStore } from './settings'
import { CORRUPT_PREFIX, STORAGE_KEYS, storageFailed, useValidatedStorage } from './storage'

const BASE = 1_700_000_000_000
const backups = () =>
  Object.keys(localStorage)
    .filter((key) => key.startsWith(CORRUPT_PREFIX))
    .toSorted()

beforeEach(() => {
  localStorage.clear()
  storageFailed.value = false
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('corrupt backups', () => {
  it('keeps only the three newest', () => {
    for (let i = 0; i < 5; i++) {
      vi.spyOn(Date, 'now').mockReturnValue(BASE + i)
      setActivePinia(createPinia())
      localStorage.setItem(STORAGE_KEYS.settings, `{oops ${i}`)
      useSettingsStore()
    }
    expect(backups()).toEqual([2, 3, 4].map((i) => `${CORRUPT_PREFIX}${BASE + i}`))
    expect(localStorage.getItem(`${CORRUPT_PREFIX}${BASE + 4}`)).toBe('{oops 4')
  })
})

describe('write failures', () => {
  const memory = (failWrites: boolean): StorageLike => {
    const data = new Map<string, string>()
    return {
      getItem: (key) => data.get(key) ?? null,
      setItem: (key, value) => {
        if (failWrites) throw new DOMException('full', 'QuotaExceededError')
        data.set(key, value)
      },
      removeItem: (key) => {
        data.delete(key)
      },
    }
  }

  it('stay quiet while storage works', async () => {
    const value = useValidatedStorage('k', v.number(), () => 1, memory(false))
    value.value = 2
    await nextTick()
    expect(storageFailed.value).toBe(false)
  })

  it('are reported when storage is full or blocked', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined)
    const value = useValidatedStorage('k', v.number(), () => 1, memory(true))
    value.value = 2
    await nextTick()
    expect(storageFailed.value).toBe(true)
  })
})
