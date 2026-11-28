<script setup lang="ts">
import { Play, RotateCcw } from '@lucide/vue'
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import AppButton from '@/components/AppButton.vue'
import OptionGroup from '@/components/OptionGroup.vue'
import SwitchField from '@/components/SwitchField.vue'
import { MODE_LABELS } from '@/domain/labels'
import {
  FAMILIES,
  FAMILY_LABELS,
  TECHNIQUES,
  type Family,
  type TechniqueId,
} from '@/domain/techniques'
import { useCardsStore } from '@/stores/cards'
import { useSessionStore } from '@/stores/session'
import { useSettingsStore } from '@/stores/settings'

const router = useRouter()
const store = useSettingsStore()
const cards = useCardsStore()
const sessionStore = useSessionStore()
const settings = computed(() => store.settings)

const MODES = [
  { value: 'mixed', label: MODE_LABELS.mixed },
  { value: 'focus', label: MODE_LABELS.focus },
  { value: 'diagnostic', label: MODE_LABELS.diagnostic },
] as const
const LEVELS = [1, 2, 3, 4, 5].map((n) => ({ value: n, label: String(n) }))
const COUNTS = [5, 10, 20].map((n) => ({ value: n, label: String(n) }))
const FOCUS_GROUPS = FAMILIES.map((family) => ({
  family,
  label: FAMILY_LABELS[family],
  techniques: TECHNIQUES.filter((t) => t.family === family),
}))

const focus = computed<TechniqueId | Family>({
  get: () => settings.value.focus ?? 'add',
  set: (value) => {
    store.settings.focus = value
  },
})

const dueToday = computed(() => {
  const end = new Date()
  end.setHours(23, 59, 59, 999)
  return cards.dueCount(end)
})

const open = computed(() => sessionStore.openSession)

function onStart(): void {
  const { mode } = settings.value
  sessionStore.start({ ...settings.value, focus: mode === 'focus' ? focus.value : null })
  void router.push({ name: 'session' })
}

function onResume(): void {
  if (sessionStore.resume()) void router.push({ name: 'session' })
}
</script>

<template>
  <section class="space-y-8">
    <header>
      <h1 class="text-3xl font-semibold">Math Trainer</h1>
      <p class="mt-1 text-slate-600 dark:text-slate-400">
        Practise the strategies, not just the answers.
      </p>
      <p class="mt-2 text-sm" data-testid="due-today">
        {{
          dueToday === 0
            ? 'Nothing due today.'
            : `${dueToday} technique${dueToday === 1 ? '' : 's'} due today.`
        }}
      </p>
    </header>

    <section
      v-if="open"
      aria-labelledby="resume-title"
      class="rounded-xl border border-indigo-200 bg-indigo-50 p-4 dark:border-indigo-900 dark:bg-indigo-950"
    >
      <h2 id="resume-title" class="font-semibold">Session in progress</h2>
      <p class="mt-1 text-sm text-slate-700 dark:text-slate-300">
        {{ MODE_LABELS[open.mode] }} · {{ open.attempts.length }} of {{ open.plan.length }} answered
      </p>
      <AppButton class="mt-3" variant="secondary" @click="onResume">
        <RotateCcw class="size-4" aria-hidden="true" />
        Resume
      </AppButton>
    </section>

    <div class="space-y-6">
      <OptionGroup v-model="store.settings.mode" label="Mode" :options="MODES" />

      <div v-if="settings.mode === 'focus'">
        <label for="focus" class="mb-1.5 block text-sm font-medium">Focus on</label>
        <select
          id="focus"
          v-model="focus"
          class="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-indigo-600 dark:border-slate-600 dark:bg-slate-900"
        >
          <optgroup v-for="group in FOCUS_GROUPS" :key="group.family" :label="group.label">
            <option :value="group.family">All {{ group.label.toLowerCase() }}</option>
            <option v-for="technique in group.techniques" :key="technique.id" :value="technique.id">
              {{ technique.title }}
            </option>
          </optgroup>
        </select>
      </div>

      <template v-if="settings.mode !== 'diagnostic'">
        <OptionGroup v-model="store.settings.level" label="Level" :options="LEVELS" />
        <OptionGroup v-model="store.settings.questionCount" label="Questions" :options="COUNTS" />
      </template>
      <p v-else class="text-sm text-slate-600 dark:text-slate-400">
        The diagnostic is the same 13 problems every time, so you can compare your results.
      </p>

      <SwitchField
        v-model="store.settings.showTechnique"
        label="Show the technique"
        description="Display the name of the strategy while you answer."
      />
    </div>

    <AppButton size="lg" @click="onStart">
      <Play class="size-5" aria-hidden="true" />
      Start
    </AppButton>
  </section>
</template>
