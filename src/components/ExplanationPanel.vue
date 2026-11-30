<script setup lang="ts">
import { AccordionRoot } from 'reka-ui'
import type { Problem } from '@/domain/types'
import ExplanationItem from './ExplanationItem.vue'
import HowItWorks from './HowItWorks.vue'
import MethodSteps from './MethodSteps.vue'
import ProblemDiagram from './ProblemDiagram.vue'

defineProps<{ problem: Problem }>()
</script>

<template>
  <AccordionRoot
    type="multiple"
    :default-value="['method']"
    class="rounded-xl border border-slate-200 dark:border-slate-800"
  >
    <ExplanationItem value="method" title="Method">
      <MethodSteps :problem="problem" />
    </ExplanationItem>
    <ExplanationItem value="guide" title="How it works">
      <HowItWorks :problem="problem" />
    </ExplanationItem>
    <ExplanationItem value="diagram" title="Diagram">
      <ProblemDiagram :problem="problem" />
    </ExplanationItem>
  </AccordionRoot>
</template>
