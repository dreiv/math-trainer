<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  /** The first line is the problem; the others start with `=` or `≈`. */
  lines: readonly string[]
  label: string
}>()

const rows = computed(() =>
  props.lines.map((line) => {
    const sign = /^[=≈]/.exec(line)?.[0] ?? ''
    return { sign, text: line.slice(sign.length).trim() }
  }),
)
</script>

<template>
  <ol
    role="list"
    :aria-label="label"
    class="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5 rounded-lg bg-slate-50 px-4 py-3 tabular-nums dark:bg-slate-900"
  >
    <li v-for="(row, i) in rows" :key="i" class="col-span-2 grid grid-cols-subgrid items-baseline">
      <span class="w-4 text-right text-slate-500 dark:text-slate-400">{{ row.sign }}</span>
      <span class="min-w-0 break-words" :class="i === 0 ? 'font-semibold' : 'font-medium'">
        {{ row.text }}
      </span>
    </li>
  </ol>
</template>
