import { defineStore } from 'pinia'
import { SettingsSchema } from '@/domain/schemas'
import type { Settings } from '@/domain/types'
import { STORAGE_KEYS, useValidatedStorage } from './storage'

export const DEFAULT_SETTINGS: Settings = {
  questionCount: 10,
  level: 1,
  mode: 'mixed',
  focus: null,
  showTechnique: false,
}

export const useSettingsStore = defineStore('settings', () => {
  const settings = useValidatedStorage<Settings>(STORAGE_KEYS.settings, SettingsSchema, () => ({
    ...DEFAULT_SETTINGS,
  }))

  function reset(): void {
    settings.value = { ...DEFAULT_SETTINGS }
  }

  return { settings, reset }
})
