<script setup lang="ts">
import { computed } from 'vue'
import { weakest, type TechniqueStats } from '@/domain/breakdown'
import type { Cards } from '@/domain/types'

const props = defineProps<{ stats: readonly TechniqueStats[]; cards: Cards }>()

const rows = computed(() => weakest(props.stats, props.stats.length))

function due(id: TechniqueStats['techniqueId']): string {
  const card = props.cards[id]
  return card ? new Date(card.due).toLocaleDateString() : '–'
}
</script>

<template>
  <div class="overflow-x-auto">
    <table class="w-full text-left text-sm" data-testid="technique-table">
      <caption class="sr-only">
        Techniques, weakest first
      </caption>
      <thead>
        <tr class="border-b border-slate-200 dark:border-slate-800">
          <th scope="col" class="py-2 pr-4 font-medium">Technique</th>
          <th scope="col" class="py-2 pr-4 text-right font-medium">Right</th>
          <th scope="col" class="py-2 pr-4 text-right font-medium">Attempts</th>
          <th scope="col" class="py-2 text-right font-medium">Next review</th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="row in rows"
          :key="row.techniqueId"
          class="border-b border-slate-100 dark:border-slate-900"
        >
          <th scope="row" class="py-2 pr-4 font-normal">{{ row.title }}</th>
          <td class="py-2 pr-4 text-right tabular-nums">{{ row.rightPercent }} %</td>
          <td class="py-2 pr-4 text-right tabular-nums">{{ row.attempts }}</td>
          <td class="py-2 text-right tabular-nums">{{ due(row.techniqueId) }}</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
