<script setup lang="ts">
import { computed } from 'vue'
import { TECHNIQUES } from '@/domain/techniques'
import type { Problem } from '@/domain/types'

const props = defineProps<{ problem: Problem; showTechnique: boolean }>()

const title = computed(() => TECHNIQUES.find((t) => t.id === props.problem.techniqueId)?.title)
</script>

<template>
  <article
    class="rounded-2xl border border-slate-200 bg-slate-50 px-6 py-10 text-center dark:border-slate-800 dark:bg-slate-900"
  >
    <p
      v-if="showTechnique && title"
      class="mb-2 text-sm font-medium tracking-wide text-indigo-700 uppercase dark:text-indigo-300"
      data-testid="hint"
    >
      {{ title }}
    </p>
    <p class="text-4xl font-semibold tabular-nums break-words sm:text-5xl" data-testid="prompt">
      {{ problem.prompt }}
    </p>
  </article>
</template>
