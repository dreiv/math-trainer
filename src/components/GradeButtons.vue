<script setup lang="ts">
import { Check, EqualApproximately, X } from '@lucide/vue'
import { ToggleGroupItem, ToggleGroupRoot } from 'reka-ui'
import { computed } from 'vue'
import { GRADE_LABELS } from '@/domain/labels'
import type { Grade } from '@/domain/types'

const props = defineProps<{ autoGrade: Grade | null }>()
const model = defineModel<Grade | null>({ default: null })

const GRADES = [
  {
    value: 'right',
    label: GRADE_LABELS.right,
    key: '1',
    icon: Check,
    on: 'data-[state=on]:bg-emerald-700 data-[state=on]:text-white dark:data-[state=on]:bg-emerald-400 dark:data-[state=on]:text-slate-950',
  },
  {
    value: 'close',
    label: GRADE_LABELS.close,
    key: '2',
    icon: EqualApproximately,
    on: 'data-[state=on]:bg-amber-700 data-[state=on]:text-white dark:data-[state=on]:bg-amber-400 dark:data-[state=on]:text-slate-950',
  },
  {
    value: 'wrong',
    label: GRADE_LABELS.wrong,
    key: '3',
    icon: X,
    on: 'data-[state=on]:bg-red-700 data-[state=on]:text-white dark:data-[state=on]:bg-red-400 dark:data-[state=on]:text-slate-950',
  },
] as const

/** A single-select toggle group reports an empty value when the active item is pressed again: ignore it. */
function select(value: unknown): void {
  if (value === 'right' || value === 'close' || value === 'wrong') model.value = value
}

const feedback = computed(() => {
  const chosen = model.value
  if (chosen === null) return 'Choose how you did.'
  if (props.autoGrade === null) return `Grade: ${GRADE_LABELS[chosen]}.`
  if (chosen === props.autoGrade) return `Auto grade: ${GRADE_LABELS[chosen]}.`
  return `Grade: ${GRADE_LABELS[chosen]} (the auto grade was ${GRADE_LABELS[props.autoGrade]}).`
})
</script>

<template>
  <div data-grade-buttons>
    <ToggleGroupRoot
      type="single"
      :model-value="model ?? undefined"
      aria-label="Your grade"
      class="grid grid-cols-3 gap-2"
      @update:model-value="select"
    >
      <ToggleGroupItem
        v-for="grade in GRADES"
        :key="grade.value"
        :value="grade.value"
        :aria-keyshortcuts="grade.key"
        :class="[
          'flex flex-col items-center gap-1 rounded-xl border border-slate-300 px-3 py-3 font-medium transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 data-[state=on]:border-transparent dark:border-slate-600 dark:hover:bg-slate-800 dark:focus-visible:outline-indigo-400',
          grade.on,
        ]"
      >
        <component :is="grade.icon" class="size-5" aria-hidden="true" />
        <span>{{ grade.label }}</span>
        <span class="flex items-center gap-1.5 text-xs font-normal">
          <kbd class="rounded border border-current px-1.5 font-mono">{{ grade.key }}</kbd>
          <span v-if="autoGrade === grade.value" data-testid="auto-badge">auto</span>
        </span>
      </ToggleGroupItem>
    </ToggleGroupRoot>
    <p aria-live="polite" class="mt-2 min-h-5 text-sm" data-testid="grade-feedback">
      {{ feedback }}
    </p>
  </div>
</template>
