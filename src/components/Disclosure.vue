<script setup lang="ts">
import { ChevronRight } from '@lucide/vue'
import { CollapsibleContent, CollapsibleRoot, CollapsibleTrigger } from 'reka-ui'

/** A closed-by-default block for the longer reading. Its content is only built once it is opened. */
defineProps<{ title: string }>()
</script>

<template>
  <CollapsibleRoot class="rounded-lg border border-slate-200 dark:border-slate-800">
    <CollapsibleTrigger
      class="group flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 dark:focus-visible:outline-indigo-400"
    >
      <ChevronRight
        class="size-4 shrink-0 transition-transform group-data-[state=open]:rotate-90"
        aria-hidden="true"
      />
      <span data-testid="disclosure-title">{{ title }}</span>
    </CollapsibleTrigger>
    <CollapsibleContent class="space-y-3 px-3 pt-1 pb-3">
      <slot />
    </CollapsibleContent>
  </CollapsibleRoot>
</template>
