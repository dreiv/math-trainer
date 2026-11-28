<script setup lang="ts">
import { Check, EqualApproximately, History, RotateCcw, X } from '@lucide/vue'
import { computed } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import AppButton from '@/components/AppButton.vue'
import TechniqueBreakdown from '@/components/TechniqueBreakdown.vue'
import { techniqueStats, weakest } from '@/domain/breakdown'
import { formatMs } from '@/domain/format'
import { levelHint, sessionScore } from '@/domain/grading'
import { settingsFromSession, toLevel } from '@/domain/sessionPlan'
import type { Grade } from '@/domain/types'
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

const hint = computed(() => {
  const s = session.value
  if (!s || diagnostic.value || score.value.total === 0) return null
  const level = toLevel(s.level)
  const result = levelHint(score.value.percent, score.value.total, level)
  if (result.action === 'raise') return `Strong session. Try level ${result.level} next.`
  if (result.action === 'lower') {
    return `That was hard. Consider level ${result.level}, or stay and review the methods below.`
  }
  if (level === 5 && score.value.percent >= 90) return 'You are at the top level. Keep it sharp.'
  return `Stay at level ${level} until you reach about 90% over at least 8 problems.`
})

const GRADES: Record<Grade, { label: string; icon: typeof Check; tone: string }> = {
  right: { label: 'Right', icon: Check, tone: 'text-emerald-800 dark:text-emerald-300' },
  close: { label: 'Close', icon: EqualApproximately, tone: 'text-amber-800 dark:text-amber-300' },
  wrong: { label: 'Wrong', icon: X, tone: 'text-red-800 dark:text-red-300' },
}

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
        {{ { mixed: 'Mixed', focus: 'Focus', diagnostic: 'Diagnostic' }[session.mode] }}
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
        <div class="overflow-x-auto">
          <table class="w-full text-left text-sm" data-testid="attempts">
            <caption class="sr-only">
              Every problem of this session
            </caption>
            <thead>
              <tr class="border-b border-slate-200 dark:border-slate-800">
                <th scope="col" class="py-2 pr-4 font-medium">Problem</th>
                <th scope="col" class="py-2 pr-4 font-medium">Your answer</th>
                <th scope="col" class="py-2 pr-4 font-medium">Correct</th>
                <th scope="col" class="py-2 pr-4 text-right font-medium">Time</th>
                <th scope="col" class="py-2 font-medium">Grade</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="attempt in attempts"
                :key="attempt.problemId"
                class="border-b border-slate-100 dark:border-slate-900"
              >
                <th scope="row" class="py-2 pr-4 font-normal tabular-nums">{{ attempt.prompt }}</th>
                <td class="py-2 pr-4 tabular-nums">{{ attempt.givenText ?? 'skipped' }}</td>
                <td class="py-2 pr-4 tabular-nums">{{ attempt.correctText }}</td>
                <td class="py-2 pr-4 text-right tabular-nums">{{ formatMs(attempt.timeMs) }}</td>
                <td class="py-2">
                  <span
                    :class="[
                      'inline-flex items-center gap-1 font-medium',
                      GRADES[attempt.grade].tone,
                    ]"
                  >
                    <component :is="GRADES[attempt.grade].icon" class="size-4" aria-hidden="true" />
                    {{ GRADES[attempt.grade].label }}
                  </span>
                  <span
                    v-if="attempt.autoGrade !== null && attempt.autoGrade !== attempt.grade"
                    class="ml-2 text-xs text-slate-600 dark:text-slate-400"
                    data-testid="overridden"
                  >
                    overridden (auto: {{ GRADES[attempt.autoGrade].label }})
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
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
