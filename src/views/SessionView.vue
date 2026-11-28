<script setup lang="ts">
import { ArrowRight, Check, Square, X } from '@lucide/vue'
import { onKeyStroke, unrefElement } from '@vueuse/core'
import { computed, nextTick, onMounted, ref, useTemplateRef, watch } from 'vue'
import { useRouter } from 'vue-router'
import AppButton from '@/components/AppButton.vue'
import ConfirmDialog from '@/components/ConfirmDialog.vue'
import ExplanationPanel from '@/components/ExplanationPanel.vue'
import GradeButtons from '@/components/GradeButtons.vue'
import ProblemCard from '@/components/ProblemCard.vue'
import SessionProgress from '@/components/SessionProgress.vue'
import TimerDisplay from '@/components/TimerDisplay.vue'
import { formatAnswer, formatMs, formatNumber } from '@/domain/format'
import type { Grade } from '@/domain/types'
import { useSessionStore } from '@/stores/session'
import { useSettingsStore } from '@/stores/settings'

const router = useRouter()
const store = useSessionStore()
const settings = useSettingsStore()

if (!store.isOpen) void router.replace({ name: 'home' })

/** After the last grade the store is `finished`, but the page keeps showing it until the route changes. */
const phase = computed(() => (store.phase === 'finished' ? 'revealed' : store.phase))
const grade = ref<Grade | null>(null)
const quitOpen = ref(false)

const stopButton = useTemplateRef('stopButton')
const answerInput = useTemplateRef<HTMLInputElement>('answerInput')
const nextButton = useTemplateRef('nextButton')
const gradeArea = useTemplateRef<HTMLDivElement>('gradeArea')

const radical = computed(() => store.current?.answer.kind === 'radical')
const inputHint = computed(() =>
  radical.value ? 'for example 6√2, 6r2 or 9' : 'a number such as 12 or 7.07',
)
const correct = computed(() => (store.current ? formatAnswer(store.current.answer) : ''))
const typed = computed(() => store.pending?.givenText ?? 'nothing typed')
const errorText = computed(() => {
  const error = store.pending?.error
  const answer = store.current?.answer
  if (error === null || error === undefined || !answer) return null
  const text = formatNumber(error, answer.kind === 'number' ? answer.precision : 3)
  return error > 0 ? `+${text}` : text
})
const relativeErrorText = computed(() => {
  const rel = store.pending?.relError
  return errorText.value !== null && rel !== null && rel !== undefined
    ? `${formatNumber(rel * 100, 1)} %`
    : null
})

function focusPrimary(): void {
  const target =
    phase.value === 'asking'
      ? unrefElement(stopButton)
      : phase.value === 'stopped'
        ? answerInput.value
        : grade.value !== null
          ? unrefElement(nextButton)
          : gradeArea.value?.querySelector('button')
  if (target instanceof HTMLElement) target.focus()
}

watch(
  [phase, () => store.index],
  ([newPhase]) => {
    if (newPhase === 'asking') grade.value = null
    if (newPhase === 'revealed') grade.value = store.autoGrade
    void nextTick(focusPrimary)
  },
  { flush: 'pre' },
)
watch(
  () => store.given,
  () => {
    store.inputError = null
  },
)
onMounted(focusPrimary)

function stop(): void {
  store.stop(performance.now())
}

function respond(): void {
  store.respond()
}

function next(): void {
  if (grade.value === null || !store.confirm(grade.value)) return
  const id = store.next()
  if (id) void router.push({ name: 'results', params: { id } })
}

function pick(chosen: Grade): void {
  grade.value = chosen
  void nextTick(() => unrefElement(nextButton)?.focus())
}

function quit(): void {
  const id = store.quit()
  void router.push(id ? { name: 'results', params: { id } } : { name: 'home' })
}

const KEY_GRADES: Record<string, Grade> = { '1': 'right', '2': 'close', '3': 'wrong' }

onKeyStroke((event) => {
  if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return
  if (quitOpen.value || !store.current) return
  const target = event.target
  const typing =
    target instanceof HTMLInputElement ||
    target instanceof HTMLTextAreaElement ||
    target instanceof HTMLSelectElement
  const onControl = target instanceof HTMLButtonElement || target instanceof HTMLAnchorElement
  const onGrade = target instanceof Element && target.closest('[data-grade-buttons]') !== null
  const activate = event.key === 'Enter' || event.key === ' '

  if (typing && event.key !== 'Enter') return
  if (phase.value === 'asking' && activate && !onControl) {
    event.preventDefault()
    stop()
  } else if (phase.value === 'stopped' && event.key === 'Enter' && (typing || !onControl)) {
    event.preventDefault()
    respond()
  } else if (phase.value === 'revealed') {
    const chosen = KEY_GRADES[event.key]
    if (chosen) {
      event.preventDefault()
      pick(chosen)
    } else if (event.key === 'Enter' && (!onControl || onGrade)) {
      event.preventDefault()
      next()
    }
  }
})
</script>

<template>
  <section v-if="store.current" class="space-y-6" aria-labelledby="session-title">
    <h1 id="session-title" class="sr-only">Practice session</h1>

    <div class="flex items-center gap-4">
      <SessionProgress class="flex-1" :current="store.index + 1" :total="store.total" />
      <AppButton variant="ghost" size="sm" @click="quitOpen = true">
        <X class="size-4" aria-hidden="true" />
        Quit
      </AppButton>
    </div>

    <ProblemCard :problem="store.current" :show-hints="settings.settings.showHints" />
    <TimerDisplay
      :started-at-ms="store.startedAtMs"
      :frozen-ms="phase === 'asking' ? null : store.frozenMs"
    />

    <div v-if="phase === 'asking'" class="flex flex-col items-center gap-2">
      <AppButton ref="stopButton" size="lg" @click="stop">
        <Square class="size-5" aria-hidden="true" />
        Stop
      </AppButton>
      <p class="text-sm text-slate-600 dark:text-slate-400">Space or Enter also stops the timer.</p>
    </div>

    <div v-else-if="phase === 'stopped'" class="space-y-2">
      <label for="answer" class="block text-sm font-medium">
        Your answer
        <span class="font-normal text-slate-600 dark:text-slate-400">
          (optional: {{ inputHint }})
        </span>
      </label>
      <div class="flex gap-3">
        <input
          id="answer"
          ref="answerInput"
          v-model="store.given"
          :inputmode="radical ? 'text' : 'decimal'"
          type="text"
          autocomplete="off"
          autocapitalize="off"
          spellcheck="false"
          :aria-invalid="store.inputError !== null"
          aria-describedby="answer-error"
          class="min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-lg tabular-nums focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-indigo-600 dark:border-slate-600 dark:bg-slate-900 dark:focus-visible:outline-indigo-400"
        />
        <AppButton @click="respond">
          <Check class="size-5" aria-hidden="true" />
          Respond
        </AppButton>
      </div>
      <p
        id="answer-error"
        aria-live="polite"
        class="min-h-5 text-sm text-red-700 dark:text-red-400"
      >
        {{ store.inputError ? `That is not a valid answer. Enter ${inputHint}.` : '' }}
      </p>
    </div>

    <div v-else class="space-y-5">
      <dl class="grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-4">
        <div>
          <dt class="text-sm text-slate-600 dark:text-slate-400">Correct answer</dt>
          <dd class="text-2xl font-semibold tabular-nums" data-testid="correct">
            {{ correct }}
          </dd>
        </div>
        <div>
          <dt class="text-sm text-slate-600 dark:text-slate-400">Your answer</dt>
          <dd class="text-2xl tabular-nums" data-testid="typed">{{ typed }}</dd>
        </div>
        <div>
          <dt class="text-sm text-slate-600 dark:text-slate-400">Time</dt>
          <dd class="text-2xl tabular-nums">{{ formatMs(store.frozenMs) }}</dd>
        </div>
        <div v-if="errorText !== null">
          <dt class="text-sm text-slate-600 dark:text-slate-400">Error</dt>
          <dd class="text-2xl tabular-nums" data-testid="error">{{ errorText }}</dd>
        </div>
        <div v-if="relativeErrorText !== null">
          <dt class="text-sm text-slate-600 dark:text-slate-400">Relative error</dt>
          <dd class="text-2xl tabular-nums" data-testid="rel-error">{{ relativeErrorText }}</dd>
        </div>
      </dl>

      <ExplanationPanel
        :key="store.current.id"
        :steps="store.current.explanation"
        :shortcut-fits="store.current.shortcutFits"
      />
      <div ref="gradeArea">
        <GradeButtons v-model="grade" :auto-grade="store.autoGrade" />
      </div>
      <div class="flex justify-end">
        <AppButton ref="nextButton" size="lg" :disabled="grade === null" @click="next">
          Next
          <ArrowRight class="size-5" aria-hidden="true" />
        </AppButton>
      </div>
    </div>

    <ConfirmDialog
      v-model:open="quitOpen"
      title="Quit this session?"
      description="The problems you have answered are kept and shown in the results."
      confirm-label="Quit"
      destructive
      @confirm="quit"
    />
  </section>
</template>
