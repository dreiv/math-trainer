<script setup lang="ts">
import { ArrowRight, Check, Square, X } from '@lucide/vue'
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import AnswerReveal from '@/components/AnswerReveal.vue'
import AppButton from '@/components/AppButton.vue'
import ConfirmDialog from '@/components/ConfirmDialog.vue'
import GradeButtons from '@/components/GradeButtons.vue'
import ProblemCard from '@/components/ProblemCard.vue'
import SessionProgress from '@/components/SessionProgress.vue'
import TimerDisplay from '@/components/TimerDisplay.vue'
import { useSessionFocus } from '@/composables/useSessionFocus'
import { useSessionKeys } from '@/composables/useSessionKeys'
import { toViewPhase } from '@/composables/viewPhase'
import type { Grade } from '@/domain/types'
import { useSessionStore } from '@/stores/session'
import { useSettingsStore } from '@/stores/settings'

const router = useRouter()
const store = useSessionStore()
const settings = useSettingsStore()

if (!store.isOpen) void router.replace({ name: 'home' })

const phase = computed(() => toViewPhase(store.phase))
const grade = ref<Grade | null>(null)
const quitOpen = ref(false)

const { focusPrimary, focusNext } = useSessionFocus(
  () => phase.value,
  () => grade.value,
)

const radical = computed(() => store.current?.answer.kind === 'radical')
const inputHint = computed(() =>
  radical.value ? 'for example 6√2, 6r2 or 9' : 'a number such as 12 or 7.07',
)
const answer = computed({
  get: () => store.given,
  set: (text: string) => store.setGiven(text),
})

watch(
  [phase, () => store.index],
  ([newPhase]) => {
    if (newPhase === 'asking') grade.value = null
    if (newPhase === 'revealed') grade.value = store.autoGrade
    void nextTick(focusPrimary)
  },
  { flush: 'pre' },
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
  focusNext()
}

function quit(): void {
  const id = store.quit()
  void router.push(id ? { name: 'results', params: { id } } : { name: 'home' })
}

useSessionKeys({
  phase: () => phase.value,
  enabled: () => !quitOpen.value && store.current !== null,
  onStop: stop,
  onRespond: respond,
  onNext: next,
  onGrade: pick,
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

    <ProblemCard :problem="store.current" :show-technique="settings.settings.showTechnique" />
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
          v-model="answer"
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
      <AnswerReveal
        :problem="store.current"
        :given-text="store.pending?.givenText ?? null"
        :error="store.pending?.error ?? null"
        :rel-error="store.pending?.relError ?? null"
        :time-ms="store.frozenMs"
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
