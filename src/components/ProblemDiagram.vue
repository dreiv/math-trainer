<script setup lang="ts">
import { computed } from 'vue'
import { techniqueGuide } from '@/domain/guide'
import type { Problem } from '@/domain/types'
import { flowToMermaid } from '@/lib/flowMermaid'
import { GUIDE } from '@/lib/guide'
import Disclosure from './Disclosure.vue'
import MermaidDiagram from './MermaidDiagram.vue'

const props = defineProps<{ problem: Problem }>()

const flow = computed(() => props.problem.walkthrough.flow)
const source = computed(() => flowToMermaid(flow.value))
const hasSkip = computed(() => flow.value.nodes.some((node) => node.tone === 'skip'))
// The guide's own diagram for the technique: where the method sits among its neighbours.
const general = computed(() => techniqueGuide(GUIDE, props.problem.techniqueId)?.diagram ?? null)
</script>

<template>
  <div class="space-y-4">
    <figure class="space-y-2">
      <figcaption
        class="text-xs font-semibold tracking-wide text-slate-600 uppercase dark:text-slate-400"
      >
        Your problem, step by step
      </figcaption>
      <MermaidDiagram :source="source" :min-scale="0.7" />
    </figure>

    <p v-if="hasSkip" class="flex items-start gap-2 text-sm text-slate-600 dark:text-slate-400">
      <span
        class="mt-1 inline-block h-3 w-5 shrink-0 rounded-sm border border-dashed border-amber-700 dark:border-amber-400"
        aria-hidden="true"
      />
      The dashed box is the shortcut that looks tempting here, and does not fit.
    </p>

    <Disclosure v-if="general" :title="`From the guide: ${general.caption}`">
      <MermaidDiagram v-for="diagram in general.sources" :key="diagram" :source="diagram" />
    </Disclosure>
  </div>
</template>
