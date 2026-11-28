<script setup lang="ts">
import {
  CategoryScale,
  Chart as ChartJS,
  Filler,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
  type ChartData,
  type ChartOptions,
} from 'chart.js'
import { useMutationObserver } from '@vueuse/core'
import { computed, ref } from 'vue'
import { Line } from 'vue-chartjs'

ChartJS.register(LineElement, PointElement, LinearScale, CategoryScale, Tooltip, Filler)

export interface ScorePoint {
  label: string
  percent: number
}

const props = defineProps<{ points: readonly ScorePoint[] }>()

const isDark = ref(document.documentElement.classList.contains('dark'))
useMutationObserver(
  document.documentElement,
  () => {
    isDark.value = document.documentElement.classList.contains('dark')
  },
  { attributes: true, attributeFilter: ['class'] },
)

const summary = computed(() => {
  const values = props.points.map((p) => p.percent)
  if (values.length === 0) return 'No sessions to chart.'
  const first = values[0] ?? 0
  const last = values.at(-1) ?? 0
  return `Score of the last ${values.length} sessions, oldest to newest: from ${first} % to ${last} %.`
})

const data = computed<ChartData<'line'>>(() => {
  const line = isDark.value ? '#818cf8' : '#4f46e5'
  return {
    labels: props.points.map((p) => p.label),
    datasets: [
      {
        label: 'Score %',
        data: props.points.map((p) => p.percent),
        borderColor: line,
        backgroundColor: isDark.value ? 'rgba(129,140,248,0.2)' : 'rgba(79,70,229,0.12)',
        pointBackgroundColor: line,
        fill: true,
        tension: 0.25,
      },
    ],
  }
})

const options = computed<ChartOptions<'line'>>(() => {
  const text = isDark.value ? '#cbd5e1' : '#334155'
  const grid = isDark.value ? 'rgba(148,163,184,0.2)' : 'rgba(100,116,139,0.2)'
  return {
    responsive: true,
    maintainAspectRatio: false,
    animation: false,
    plugins: { legend: { display: false } },
    scales: {
      y: {
        min: 0,
        max: 100,
        ticks: { color: text, callback: (v) => `${v} %` },
        grid: { color: grid },
      },
      x: { ticks: { color: text, maxTicksLimit: 6 }, grid: { display: false } },
    },
  }
})
</script>

<template>
  <figure class="m-0">
    <div class="h-56 w-full" aria-hidden="true">
      <Line :data="data" :options="options" />
    </div>
    <figcaption class="sr-only">{{ summary }}</figcaption>
  </figure>
</template>
