<script setup lang="ts">
import { Download, Trash2, Upload } from '@lucide/vue'
import { ref } from 'vue'
import { buildExport, mergeSessions, parseImport } from '@/domain/exportImport'
import type { Cards } from '@/domain/types'
import { useCardsStore } from '@/stores/cards'
import { useHistoryStore } from '@/stores/history'
import AppButton from './AppButton.vue'
import ConfirmDialog from './ConfirmDialog.vue'

const history = useHistoryStore()
const cardsStore = useCardsStore()

const fileInput = ref<HTMLInputElement | null>(null)
const message = ref('')
const failed = ref(false)
const clearOpen = ref(false)
const cardsOpen = ref(false)
const incomingCards = ref<Cards>({})

function exportData(): void {
  const file = buildExport(history.sessions, cardsStore.cards)
  const blob = new Blob([JSON.stringify(file, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `math-trainer-${file.exportedAt.slice(0, 10)}.json`
  document.body.append(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}

async function onFile(event: Event): Promise<void> {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (!file) return
  const result = parseImport(await file.text())
  failed.value = !result.ok
  if (!result.ok) {
    message.value = result.message
    return
  }
  const merged = mergeSessions(history.sessions, result.file.sessions)
  history.sessions = merged.sessions
  message.value = `Imported: ${merged.added} new ${merged.added === 1 ? 'session' : 'sessions'} added.`
  if (Object.keys(result.file.cards).length > 0) {
    incomingCards.value = result.file.cards
    cardsOpen.value = true
  }
}

function replaceCards(): void {
  cardsStore.cards = incomingCards.value
  message.value += ' Review schedule replaced.'
}

function clearAll(): void {
  history.clear()
  cardsStore.reset()
  message.value = 'All history and review data deleted.'
  failed.value = false
}
</script>

<template>
  <div class="space-y-2">
    <div class="flex flex-wrap gap-3">
      <AppButton variant="secondary" @click="exportData">
        <Download class="size-5" aria-hidden="true" />
        Export
      </AppButton>
      <AppButton variant="secondary" @click="fileInput?.click()">
        <Upload class="size-5" aria-hidden="true" />
        Import
      </AppButton>
      <AppButton variant="ghost" @click="clearOpen = true">
        <Trash2 class="size-5" aria-hidden="true" />
        Clear all
      </AppButton>
      <input
        ref="fileInput"
        type="file"
        accept="application/json,.json"
        class="hidden"
        data-testid="import-input"
        aria-label="Import file"
        @change="onFile"
      />
    </div>
    <p
      aria-live="polite"
      :class="['min-h-5 text-sm', failed ? 'text-red-700 dark:text-red-400' : '']"
      data-testid="data-message"
    >
      {{ message }}
    </p>
  </div>
  <ConfirmDialog
    v-model:open="clearOpen"
    title="Delete all history?"
    description="Every session and your review schedule are removed from this browser. Export first if you want a copy."
    confirm-label="Delete everything"
    destructive
    @confirm="clearAll"
  />
  <ConfirmDialog
    v-model:open="cardsOpen"
    title="Replace your review schedule?"
    description="The file contains a review schedule. Replacing it overwrites the one in this browser. The imported sessions are kept either way."
    confirm-label="Replace schedule"
    cancel-label="Keep mine"
    @confirm="replaceCards"
  />
</template>
