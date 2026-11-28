<script setup lang="ts">
import { computed } from 'vue'
import { formatAnswer, formatMs, formatNumber } from '@/domain/format'
import type { Problem } from '@/domain/types'
import ExplanationPanel from './ExplanationPanel.vue'

const props = defineProps<{
  problem: Problem
  givenText: string | null
  error: number | null
  relError: number | null
  timeMs: number
}>()

const correct = computed(() => formatAnswer(props.problem.answer))
const typed = computed(() => props.givenText ?? 'nothing typed')
const errorText = computed(() => {
  if (props.error === null) return null
  const { answer } = props.problem
  const text = formatNumber(props.error, answer.kind === 'number' ? answer.precision : 3)
  return props.error > 0 ? `+${text}` : text
})
const relativeErrorText = computed(() =>
  errorText.value !== null && props.relError !== null
    ? `${formatNumber(props.relError * 100, 1)} %`
    : null,
)
</script>

<template>
  <div class="space-y-5">
    <dl class="grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-4">
      <div>
        <dt class="text-sm text-slate-600 dark:text-slate-400">Correct answer</dt>
        <dd class="text-2xl font-semibold tabular-nums" data-testid="correct">
          {{ correct }}
        </dd>
      </div>
      <div>
        <dt class="text-sm text-slate-600 dark:text-slate-400">Your answer</dt>
        <dd class="text-2xl tabular-nums" data-testid="typed">{{ typed }}</dd>
      </div>
      <div>
        <dt class="text-sm text-slate-600 dark:text-slate-400">Time</dt>
        <dd class="text-2xl tabular-nums">{{ formatMs(timeMs) }}</dd>
      </div>
      <div v-if="errorText !== null">
        <dt class="text-sm text-slate-600 dark:text-slate-400">Error</dt>
        <dd class="text-2xl tabular-nums" data-testid="error">{{ errorText }}</dd>
      </div>
      <div v-if="relativeErrorText !== null">
        <dt class="text-sm text-slate-600 dark:text-slate-400">Relative error</dt>
        <dd class="text-2xl tabular-nums" data-testid="rel-error">{{ relativeErrorText }}</dd>
      </div>
    </dl>

    <ExplanationPanel
      :key="problem.id"
      :steps="problem.explanation"
      :shortcut-fits="problem.shortcutFits"
      :technique-id="problem.techniqueId"
    />
  </div>
</template>
