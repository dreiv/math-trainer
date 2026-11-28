<script setup lang="ts">
import { AccordionRoot } from 'reka-ui'
import { computed } from 'vue'
import { techniqueGuide } from '@/domain/guide'
import type { TechniqueId } from '@/domain/types'
import { GUIDE } from '@/lib/guide'
import ExplanationItem from './ExplanationItem.vue'
import GuideProse from './GuideProse.vue'
import MermaidDiagram from './MermaidDiagram.vue'

const props = defineProps<{
  steps: readonly string[]
  shortcutFits: boolean
  techniqueId: TechniqueId
}>()

const guide = computed(() => techniqueGuide(GUIDE, props.techniqueId))
</script>

<template>
  <AccordionRoot
    type="multiple"
    :default-value="['method']"
    class="rounded-xl border border-slate-200 dark:border-slate-800"
  >
    <ExplanationItem value="method" title="Method">
      <p v-if="!shortcutFits" class="mb-2 text-sm font-medium text-amber-800 dark:text-amber-300">
        The tempting shortcut does not fit this one.
      </p>
      <ol class="list-decimal space-y-1 pl-5" data-testid="steps">
        <li v-for="(step, i) in steps" :key="i">{{ step }}</li>
      </ol>
    </ExplanationItem>

    <template v-if="guide">
      <ExplanationItem value="guide" title="How it works">
        <GuideProse :markdown="guide.body" />
        <p class="mt-3 text-xs text-slate-600 dark:text-slate-400" data-testid="guide-source">
          Guide section {{ guide.number }}: {{ guide.heading }}
        </p>
      </ExplanationItem>

      <ExplanationItem v-if="guide.diagram" value="diagram" title="Diagram">
        <p class="mb-2 text-sm font-medium">{{ guide.diagram.caption }}</p>
        <MermaidDiagram v-for="source in guide.diagram.sources" :key="source" :source="source" />
      </ExplanationItem>
    </template>
  </AccordionRoot>
</template>
