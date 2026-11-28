<script setup lang="ts">
import { Check, EqualApproximately, X } from '@lucide/vue'
import { formatMs } from '@/domain/format'
import { GRADE_LABELS } from '@/domain/labels'
import type { Attempt, Grade } from '@/domain/types'

defineProps<{ attempts: readonly Attempt[] }>()

const GRADE_STYLES: Record<Grade, { icon: typeof Check; tone: string }> = {
  right: { icon: Check, tone: 'text-emerald-800 dark:text-emerald-300' },
  close: { icon: EqualApproximately, tone: 'text-amber-800 dark:text-amber-300' },
  wrong: { icon: X, tone: 'text-red-800 dark:text-red-300' },
}
</script>

<template>
  <div class="overflow-x-auto">
    <table class="w-full text-left text-sm" data-testid="attempts">
      <caption class="sr-only">
        Every problem of this session
      </caption>
      <thead>
        <tr class="border-b border-slate-200 dark:border-slate-800">
          <th scope="col" class="py-2 pr-4 font-medium">Problem</th>
          <th scope="col" class="py-2 pr-4 font-medium">Your answer</th>
          <th scope="col" class="py-2 pr-4 font-medium">Correct</th>
          <th scope="col" class="py-2 pr-4 text-right font-medium">Time</th>
          <th scope="col" class="py-2 font-medium">Grade</th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="attempt in attempts"
          :key="attempt.problemId"
          class="border-b border-slate-100 dark:border-slate-900"
        >
          <th scope="row" class="py-2 pr-4 font-normal tabular-nums">{{ attempt.prompt }}</th>
          <td class="py-2 pr-4 tabular-nums">{{ attempt.givenText ?? 'skipped' }}</td>
          <td class="py-2 pr-4 tabular-nums">{{ attempt.correctText }}</td>
          <td class="py-2 pr-4 text-right tabular-nums">{{ formatMs(attempt.timeMs) }}</td>
          <td class="py-2">
            <span
              :class="[
                'inline-flex items-center gap-1 font-medium',
                GRADE_STYLES[attempt.grade].tone,
              ]"
            >
              <component :is="GRADE_STYLES[attempt.grade].icon" class="size-4" aria-hidden="true" />
              {{ GRADE_LABELS[attempt.grade] }}
            </span>
            <span
              v-if="attempt.autoGrade !== null && attempt.autoGrade !== attempt.grade"
              class="ml-2 text-xs text-slate-600 dark:text-slate-400"
              data-testid="overridden"
            >
              overridden (auto: {{ GRADE_LABELS[attempt.autoGrade] }})
            </span>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
