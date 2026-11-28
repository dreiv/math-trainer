<script setup lang="ts">
import { TabsContent, TabsList, TabsRoot, TabsTrigger } from 'reka-ui'
import { computed, defineAsyncComponent } from 'vue'
import { RouterLink } from 'vue-router'
import ChartUnavailable from '@/components/ChartUnavailable.vue'
import HistoryDataTools from '@/components/HistoryDataTools.vue'
import HistorySessionList from '@/components/HistorySessionList.vue'
import HistoryTechniques from '@/components/HistoryTechniques.vue'
import { techniqueStats } from '@/domain/breakdown'
import { sessionScore } from '@/domain/grading'
import type { Session } from '@/domain/types'
import { useCardsStore } from '@/stores/cards'
import { useHistoryStore } from '@/stores/history'

const ScoreChart = defineAsyncComponent({
  loader: () => import('@/components/ScoreChart.vue'),
  errorComponent: ChartUnavailable,
})

const CHART_SESSIONS = 30
const history = useHistoryStore()
const cards = useCardsStore()

const byStart = (a: Session, b: Session): number => a.startedAt.localeCompare(b.startedAt)

const newestFirst = computed(() => history.sessions.toSorted((a, b) => byStart(b, a)))
/** Oldest to newest, so the chart reads left to right. */
const chartPoints = computed(() =>
  history.sessions
    .filter((s) => s.attempts.length > 0)
    .toSorted(byStart)
    .slice(-CHART_SESSIONS)
    .map((s) => ({
      label: new Date(s.startedAt).toLocaleDateString(),
      percent: sessionScore(s.attempts).percent,
    })),
)
const stats = computed(() => techniqueStats(history.sessions.flatMap((s) => s.attempts)))

const TAB =
  'rounded-lg px-4 py-2 font-medium text-slate-700 hover:bg-slate-100 data-[state=active]:bg-indigo-600 data-[state=active]:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 dark:text-slate-300 dark:hover:bg-slate-800 dark:data-[state=active]:bg-indigo-500 dark:data-[state=active]:text-slate-950'
</script>

<template>
  <section class="space-y-6" aria-labelledby="history-title">
    <h1 id="history-title" class="text-2xl font-semibold">History</h1>

    <div v-if="history.sessions.length === 0" class="space-y-3" data-testid="empty">
      <p>No sessions yet. Finish a practice session and it shows up here.</p>
      <p>
        <RouterLink class="underline" :to="{ name: 'home' }">Start practising</RouterLink>
      </p>
    </div>

    <TabsRoot v-else default-value="sessions" class="space-y-4">
      <TabsList class="flex gap-2" aria-label="History views">
        <TabsTrigger value="sessions" :class="TAB">Sessions</TabsTrigger>
        <TabsTrigger value="techniques" :class="TAB">Techniques</TabsTrigger>
      </TabsList>
      <TabsContent value="sessions" class="space-y-4">
        <ScoreChart v-if="chartPoints.length > 1" :points="chartPoints" data-testid="chart" />
        <HistorySessionList :sessions="newestFirst" @remove="history.remove" />
      </TabsContent>
      <TabsContent value="techniques">
        <HistoryTechniques :stats="stats" :cards="cards.cards" />
      </TabsContent>
    </TabsRoot>

    <HistoryDataTools />
  </section>
</template>
