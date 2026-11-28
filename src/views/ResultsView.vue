<script setup lang="ts">
import { History, RotateCcw } from '@lucide/vue'
import { computed } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import AppButton from '@/components/AppButton.vue'
import AttemptsTable from '@/components/AttemptsTable.vue'
import TechniqueBreakdown from '@/components/TechniqueBreakdown.vue'
import { levelAdvice, type LevelAdvice } from '@/domain/advice'
import { techniqueStats, weakest } from '@/domain/breakdown'
import { formatMs } from '@/domain/format'
import { sessionScore } from '@/domain/grading'
import { MODE_LABELS } from '@/domain/labels'
import { settingsFromSession } from '@/domain/sessionPlan'
import { useHistoryStore } from '@/stores/history'
import { useSessionStore } from '@/stores/session'
import { useSettingsStore } from '@/stores/settings'

const route = useRoute()
const router = useRouter()
const history = useHistoryStore()
const sessionStore = useSessionStore()
const settingsStore = useSettingsStore()

const session = computed(() => history.sessions.find((s) => s.id === route.params.id) ?? null)
const attempts = computed(() => session.value?.attempts ?? [])
const score = computed(() => sessionScore(attempts.value))
const stats = computed(() => techniqueStats(attempts.value))
const diagnostic = computed(() => session.value?.mode === 'diagnostic')
const toPractise = computed(() => weakest(stats.value, 3).filter((s) => s.rightPercent < 100))

function adviceText(advice: LevelAdvice): string {
  switch (advice.kind) {
    case 'raise':
      return `Strong session. Try level ${advice.level} next.`
    case 'lower':
      return `That was hard. Consider level ${advice.level}, or stay and review the methods below.`
    case 'top':
      return 'You are at the top level. Keep it sharp.'
    case 'stay':
      return `Stay at level ${advice.level} until you reach about 90% over at least 8 problems.`
  }
}

const hint = computed(() => {
  const s = session.value
  if (!s || diagnostic.value || score.value.total === 0) return null
  return adviceText(levelAdvice(score.value.percent, score.value.total, s.level))
})

const medianText = computed(() =>
  score.value.rightCount === 0 ? '–' : formatMs(score.value.medianMsRight),
)
const formatPoints = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(1))

function practiceAgain(): void {
  if (!session.value) return
  sessionStore.start(settingsFromSession(session.value, settingsStore.settings))
  void router.push({ name: 'session' })
}
</script>

<template>
  <section v-if="session" class="space-y-8" aria-labelledby="results-title">
    <header>
      <h1 id="results-title" class="text-2xl font-semibold">Results</h1>
      <p class="text-sm text-slate-600 dark:text-slate-400">
        {{ new Date(session.startedAt).toLocaleString() }} ·
        {{ MODE_LABELS[session.mode] }}
        <template v-if="!diagnostic"> · level {{ session.level }}</template>
        <template v-if="session.finishedAt === null"> · unfinished</template>
      </p>
    </header>

    <p v-if="attempts.length === 0" data-testid="empty">
      No answers were recorded in this session.
    </p>

    <template v-else>
      <div class="rounded-2xl bg-slate-50 p-6 dark:bg-slate-900">
        <p class="text-6xl font-semibold tabular-nums" data-testid="percent">
          {{ score.percent }} %
        </p>
        <p class="mt-1 tabular-nums" data-testid="points">
          {{ formatPoints(score.points) }} / {{ score.total }} points
        </p>
        <dl class="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div>
            <dt class="text-sm text-slate-600 dark:text-slate-400">Right</dt>
            <dd class="text-xl tabular-nums" data-testid="right-count">{{ score.rightCount }}</dd>
          </div>
          <div>
            <dt class="text-sm text-slate-600 dark:text-slate-400">Close</dt>
            <dd class="text-xl tabular-nums" data-testid="close-count">{{ score.closeCount }}</dd>
          </div>
          <div>
            <dt class="text-sm text-slate-600 dark:text-slate-400">Wrong</dt>
            <dd class="text-xl tabular-nums" data-testid="wrong-count">{{ score.wrongCount }}</dd>
          </div>
          <div>
            <dt class="text-sm text-slate-600 dark:text-slate-400">Median time (right)</dt>
            <dd class="text-xl tabular-nums" data-testid="median">{{ medianText }}</dd>
          </div>
        </dl>
        <p v-if="hint" class="mt-4" data-testid="hint">{{ hint }}</p>
      </div>

      <section v-if="diagnostic" aria-labelledby="practise-title" data-testid="practise">
        <h2 id="practise-title" class="mb-2 text-lg font-semibold">What to practise</h2>
        <p v-if="toPractise.length === 0">Every technique was answered right. Nicely done.</p>
        <ol v-else class="list-decimal space-y-2 pl-5">
          <li v-for="row in toPractise" :key="row.techniqueId">
            <span class="font-medium">{{ row.title }}</span>
            ({{ row.rightPercent }} % right)
            <span class="block text-sm text-slate-600 dark:text-slate-400">
              Guide section {{ row.guideSection }}
            </span>
          </li>
        </ol>
      </section>

      <section aria-labelledby="techniques-title">
        <h2 id="techniques-title" class="mb-2 text-lg font-semibold">By technique</h2>
        <TechniqueBreakdown :rows="stats" />
      </section>

      <section aria-labelledby="attempts-title">
        <h2 id="attempts-title" class="mb-2 text-lg font-semibold">Your answers</h2>
        <AttemptsTable :attempts="attempts" />
      </section>
    </template>

    <div class="flex flex-wrap gap-3">
      <AppButton v-if="attempts.length > 0" @click="practiceAgain">
        <RotateCcw class="size-5" aria-hidden="true" />
        Practice again
      </AppButton>
      <AppButton as-child variant="secondary">
        <RouterLink :to="{ name: 'history' }">
          <History class="size-5" aria-hidden="true" />
          History
        </RouterLink>
      </AppButton>
    </div>
  </section>

  <section v-else aria-labelledby="missing-title" data-testid="missing">
    <h1 id="missing-title" class="text-2xl font-semibold">Session not found</h1>
    <p class="mt-2">This session is not in your history (it may have been deleted).</p>
    <p class="mt-4">
      <RouterLink class="underline" :to="{ name: 'home' }">Back to Home</RouterLink>
    </p>
  </section>
</template>
