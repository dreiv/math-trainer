<script setup lang="ts">
import { Check, ExternalLink, TriangleExclamationPoint, X } from '@lucide/vue'
import { computed, type Component } from 'vue'
import { siblingExample } from '@/domain/example'
import { techniqueGuide } from '@/domain/guide'
import { NOTES, type TechniqueNotes } from '@/domain/notes'
import type { Problem } from '@/domain/types'
import { GUIDE, guideSectionId } from '@/lib/guide'
import Disclosure from './Disclosure.vue'
import GuideProse from './GuideProse.vue'
import MathText from './MathText.vue'
import WorkedLines from './WorkedLines.vue'

const props = defineProps<{ problem: Problem }>()

interface Row {
  key: Exclude<keyof TechniqueNotes, 'idea'>
  label: string
  icon: Component
  tone: string
}

// Each row has an icon and a word, so the meaning never depends on colour alone.
const ROWS: readonly Row[] = [
  {
    key: 'fits',
    label: 'Use it when',
    icon: Check,
    tone: 'text-emerald-800 dark:text-emerald-300',
  },
  { key: 'skip', label: 'Skip it when', icon: X, tone: 'text-slate-700 dark:text-slate-300' },
  {
    key: 'trap',
    label: 'Watch out',
    icon: TriangleExclamationPoint,
    tone: 'text-amber-800 dark:text-amber-300',
  },
]

const notes = computed(() => NOTES[props.problem.techniqueId])
const example = computed(() => siblingExample(props.problem))
const guide = computed(() => techniqueGuide(GUIDE, props.problem.techniqueId))
const guideId = computed(() => (guide.value ? guideSectionId(guide.value.number) : null))
</script>

<template>
  <div class="space-y-5">
    <p class="leading-relaxed" data-testid="idea"><MathText :text="notes.idea" /></p>

    <section class="space-y-2">
      <h3 class="text-xs font-semibold tracking-wide text-slate-600 uppercase dark:text-slate-400">
        Same idea, new numbers
      </h3>
      <WorkedLines
        :lines="example.worked"
        :label="`Another example: ${example.prompt}`"
        data-testid="example"
      />
    </section>

    <dl class="space-y-4 text-sm">
      <div v-for="row in ROWS" :key="row.key" class="grid gap-1 sm:grid-cols-[8rem_1fr] sm:gap-3">
        <dt class="flex items-start gap-1.5 font-medium" :class="row.tone">
          <component :is="row.icon" class="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          {{ row.label }}
        </dt>
        <dd class="min-w-0 leading-relaxed"><MathText :text="notes[row.key]" /></dd>
      </div>
    </dl>

    <Disclosure v-if="guide" :title="`Guide section ${guide.number}: ${guide.heading}`">
      <GuideProse :markdown="guide.body" />
      <RouterLink
        v-if="guideId"
        :to="{ name: 'guide', query: { s: guideId } }"
        target="_blank"
        rel="noopener"
        class="inline-flex items-center gap-1 rounded text-sm font-medium text-indigo-700 underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 dark:text-indigo-300 dark:focus-visible:outline-indigo-400"
      >
        Open in the full guide
        <ExternalLink class="size-3.5" aria-hidden="true" />
        <span class="sr-only">(opens in a new tab)</span>
      </RouterLink>
    </Disclosure>
  </div>
</template>
