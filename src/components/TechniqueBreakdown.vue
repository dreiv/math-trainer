<script setup lang="ts">
import { formatMs } from '@/domain/format'
import type { TechniqueStats } from '@/domain/breakdown'

defineProps<{ rows: readonly TechniqueStats[] }>()
</script>

<template>
  <div class="overflow-x-auto">
    <table class="w-full text-left text-sm" data-testid="breakdown">
      <caption class="sr-only">
        Results per technique
      </caption>
      <thead>
        <tr class="border-b border-slate-200 dark:border-slate-800">
          <th scope="col" class="py-2 pr-4 font-medium">Technique</th>
          <th scope="col" class="py-2 pr-4 text-right font-medium">Attempts</th>
          <th scope="col" class="py-2 pr-4 text-right font-medium">Right</th>
          <th scope="col" class="py-2 text-right font-medium">Mean time (right)</th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="row in rows"
          :key="row.techniqueId"
          class="border-b border-slate-100 dark:border-slate-900"
          :data-technique="row.techniqueId"
        >
          <th scope="row" class="py-2 pr-4 font-normal">{{ row.title }}</th>
          <td class="py-2 pr-4 text-right tabular-nums">{{ row.attempts }}</td>
          <td class="py-2 pr-4 text-right tabular-nums">{{ row.rightPercent }} %</td>
          <td class="py-2 text-right tabular-nums">
            {{ row.meanMsRight === null ? '–' : formatMs(row.meanMsRight) }}
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
