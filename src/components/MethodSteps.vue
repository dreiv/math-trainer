<script setup lang="ts">
import { TriangleExclamationPoint } from '@lucide/vue'
import type { Problem } from '@/domain/types'
import MathText from './MathText.vue'
import WorkedLines from './WorkedLines.vue'

defineProps<{ problem: Problem }>()
</script>

<template>
  <div class="space-y-5">
    <p
      v-if="!problem.shortcutFits"
      class="flex items-start gap-2 rounded-lg bg-amber-50 px-3 py-2 text-sm font-medium text-amber-900 dark:bg-amber-950 dark:text-amber-200"
    >
      <TriangleExclamationPoint class="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      The tempting shortcut does not fit this one.
    </p>

    <ol role="list" class="space-y-3" data-testid="steps">
      <li v-for="(step, i) in problem.explanation" :key="i" class="flex gap-3">
        <span
          class="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xs font-semibold text-indigo-800 tabular-nums dark:bg-indigo-950 dark:text-indigo-200"
          aria-hidden="true"
          >{{ i + 1 }}</span
        >
        <span class="min-w-0 leading-relaxed"><MathText :text="step" /></span>
      </li>
    </ol>

    <section class="space-y-2">
      <h3 class="text-xs font-semibold tracking-wide text-slate-600 uppercase dark:text-slate-400">
        Written out
      </h3>
      <WorkedLines
        :lines="problem.walkthrough.worked"
        :label="`Written out: ${problem.prompt}`"
        data-testid="written-out"
      />
    </section>
  </div>
</template>
