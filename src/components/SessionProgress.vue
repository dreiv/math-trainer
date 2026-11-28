<script setup lang="ts">
import { ProgressIndicator, ProgressRoot } from 'reka-ui'
import { computed } from 'vue'

const props = defineProps<{ current: number; total: number }>()

const percent = computed(() => (props.total === 0 ? 0 : (props.current / props.total) * 100))
const label = (value: number | null | undefined, max: number) => `Question ${value ?? 0} of ${max}`
</script>

<template>
  <div class="flex items-center gap-3">
    <ProgressRoot
      :model-value="current"
      :max="Math.max(total, 1)"
      :get-value-label="label"
      class="h-2 flex-1 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800"
    >
      <ProgressIndicator
        class="h-full rounded-full bg-indigo-600 transition-[width] dark:bg-indigo-400"
        :style="{ width: `${percent}%` }"
      />
    </ProgressRoot>
    <span class="text-sm tabular-nums" data-testid="progress-text"
      >{{ current }} / {{ total }}</span
    >
  </div>
</template>
