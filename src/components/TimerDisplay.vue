<script setup lang="ts">
import { Timer } from '@lucide/vue'
import { useRafFn } from '@vueuse/core'
import { computed, ref, watch } from 'vue'
import { formatClock } from '@/domain/format'

const props = defineProps<{
  /** `performance.now()` when the timer started. */
  startedAtMs: number
  /** The frozen time once stopped; `null` while running. */
  frozenMs: number | null
}>()

const now = ref(performance.now())
const { pause, resume } = useRafFn(
  () => {
    now.value = performance.now()
  },
  { immediate: false },
)

watch(
  () => props.frozenMs === null,
  (running) => {
    if (!running) return pause()
    now.value = performance.now()
    resume()
  },
  { immediate: true },
)

const elapsed = computed(() => props.frozenMs ?? Math.max(0, now.value - props.startedAtMs))
</script>

<template>
  <p role="timer" aria-live="off" class="flex items-center justify-center gap-2 text-2xl">
    <Timer class="size-5 text-slate-500 dark:text-slate-400" aria-hidden="true" />
    <span class="font-mono tabular-nums" data-testid="timer">{{ formatClock(elapsed) }}</span>
  </p>
</template>
