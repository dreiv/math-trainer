<script setup lang="ts">
import { Download, Trash2, Upload } from '@lucide/vue'
import { ref } from 'vue'
import { useHistoryTransfer } from '@/composables/useHistoryTransfer'
import AppButton from './AppButton.vue'
import ConfirmDialog from './ConfirmDialog.vue'

const { feedback, cardsDialogOpen, exportData, importFile, replaceCards, clearAll } =
  useHistoryTransfer()

const fileInput = ref<HTMLInputElement | null>(null)
const clearOpen = ref(false)

async function onFile(): Promise<void> {
  const input = fileInput.value
  const file = input?.files?.[0]
  if (input) input.value = ''
  if (file) await importFile(file)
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
      :class="[
        'min-h-5 text-sm',
        feedback?.kind === 'error' ? 'text-red-700 dark:text-red-400' : '',
      ]"
      data-testid="data-message"
    >
      {{ feedback?.text ?? '' }}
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
    v-model:open="cardsDialogOpen"
    title="Replace your review schedule?"
    description="The file contains a review schedule. Replacing it overwrites the one in this browser. The imported sessions are kept either way."
    confirm-label="Replace schedule"
    cancel-label="Keep mine"
    @confirm="replaceCards"
  />
</template>
