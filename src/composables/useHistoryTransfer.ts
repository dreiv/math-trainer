import { ref } from 'vue'
import { buildExport, mergeSessions, parseImport } from '@/domain/exportImport'
import type { Cards } from '@/domain/types'
import { downloadJson } from '@/lib/download'
import { useCardsStore } from '@/stores/cards'
import { useHistoryStore } from '@/stores/history'

export interface Feedback {
  kind: 'info' | 'error'
  text: string
}

/** Export, import and delete of the stored history and review schedule. */
export function useHistoryTransfer() {
  const history = useHistoryStore()
  const cardsStore = useCardsStore()

  const feedback = ref<Feedback | null>(null)
  /** Asks whether an imported review schedule may replace the current one. */
  const cardsDialogOpen = ref(false)
  let incomingCards: Cards = {}

  function exportData(): void {
    const file = buildExport(history.sessions, cardsStore.cards)
    downloadJson(`math-trainer-${file.exportedAt.slice(0, 10)}.json`, file)
  }

  async function importFile(file: File): Promise<void> {
    let text: string
    try {
      text = await file.text()
    } catch {
      feedback.value = { kind: 'error', text: 'The file could not be read.' }
      return
    }
    const result = parseImport(text)
    if (!result.ok) {
      feedback.value = { kind: 'error', text: result.message }
      return
    }
    const merged = mergeSessions(history.sessions, result.file.sessions)
    history.replaceAll(merged.sessions)
    feedback.value = {
      kind: 'info',
      text: `Imported: ${merged.added} new ${merged.added === 1 ? 'session' : 'sessions'} added.`,
    }
    if (Object.keys(result.file.cards).length > 0) {
      incomingCards = result.file.cards
      cardsDialogOpen.value = true
    }
  }

  function replaceCards(): void {
    cardsStore.replaceAll(incomingCards)
    feedback.value = {
      kind: 'info',
      text: `${feedback.value?.text ?? ''} Review schedule replaced.`,
    }
  }

  function clearAll(): void {
    history.clear()
    cardsStore.reset()
    feedback.value = { kind: 'info', text: 'All history and review data deleted.' }
  }

  return { feedback, cardsDialogOpen, exportData, importFile, replaceCards, clearAll }
}
