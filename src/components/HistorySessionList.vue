<script setup lang="ts">
import { Trash2 } from '@lucide/vue'
import { ref } from 'vue'
import { RouterLink } from 'vue-router'
import { formatMs } from '@/domain/format'
import { sessionScore } from '@/domain/grading'
import type { Session } from '@/domain/types'
import AppButton from './AppButton.vue'
import ConfirmDialog from './ConfirmDialog.vue'

defineProps<{ sessions: readonly Session[] }>()
const emit = defineEmits<{ remove: [id: string] }>()

const MODES = { mixed: 'Mixed', focus: 'Focus', diagnostic: 'Diagnostic' } as const

const pendingId = ref<string | null>(null)
const dialogOpen = ref(false)

function ask(id: string): void {
  pendingId.value = id
  dialogOpen.value = true
}

function confirmRemove(): void {
  if (pendingId.value !== null) emit('remove', pendingId.value)
  pendingId.value = null
}

function meanMs(session: Session): number {
  const n = session.attempts.length
  return n === 0 ? 0 : session.attempts.reduce((sum, a) => sum + a.timeMs, 0) / n
}
</script>

<template>
  <ul class="divide-y divide-slate-200 dark:divide-slate-800" data-testid="session-list">
    <li v-for="s in sessions" :key="s.id" class="flex items-center gap-2" data-testid="session-row">
      <RouterLink
        :to="{ name: 'results', params: { id: s.id } }"
        class="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-4 gap-y-1 rounded-lg py-3 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-indigo-600 dark:hover:bg-slate-900"
      >
        <span class="w-48 tabular-nums">{{ new Date(s.startedAt).toLocaleString() }}</span>
        <span>
          {{ MODES[s.mode]
          }}<template v-if="s.mode !== 'diagnostic'"> · level {{ s.level }}</template>
        </span>
        <span class="font-medium tabular-nums">{{ sessionScore(s.attempts).percent }} %</span>
        <span class="text-sm text-slate-600 tabular-nums dark:text-slate-400">
          mean {{ formatMs(meanMs(s)) }}
        </span>
        <span v-if="s.finishedAt === null" class="text-sm text-slate-600 dark:text-slate-400">
          unfinished
        </span>
      </RouterLink>
      <AppButton
        variant="ghost"
        size="sm"
        :aria-label="`Delete session from ${new Date(s.startedAt).toLocaleString()}`"
        @click="ask(s.id)"
      >
        <Trash2 class="size-4" aria-hidden="true" />
      </AppButton>
    </li>
  </ul>
  <ConfirmDialog
    v-model:open="dialogOpen"
    title="Delete this session?"
    description="It is removed from your history. Your review schedule is not changed."
    confirm-label="Delete"
    destructive
    @confirm="confirmRemove"
  />
</template>
