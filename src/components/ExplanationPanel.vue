<script setup lang="ts">
import { ChevronDown } from '@lucide/vue'
import { CollapsibleContent, CollapsibleRoot, CollapsibleTrigger } from 'reka-ui'

defineProps<{ steps: readonly string[]; shortcutFits: boolean }>()
</script>

<template>
  <CollapsibleRoot
    :default-open="true"
    class="rounded-xl border border-slate-200 dark:border-slate-800"
  >
    <CollapsibleTrigger
      class="group flex w-full items-center justify-between rounded-xl px-4 py-3 font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 dark:focus-visible:outline-indigo-400"
    >
      <span>Method</span>
      <ChevronDown
        class="size-4 transition-transform group-data-[state=open]:rotate-180"
        aria-hidden="true"
      />
    </CollapsibleTrigger>
    <CollapsibleContent class="px-4 pb-4">
      <p v-if="!shortcutFits" class="mb-2 text-sm font-medium text-amber-800 dark:text-amber-300">
        The tempting shortcut does not fit this one.
      </p>
      <ol class="list-decimal space-y-1 pl-5" data-testid="steps">
        <li v-for="(step, i) in steps" :key="i">{{ step }}</li>
      </ol>
    </CollapsibleContent>
  </CollapsibleRoot>
</template>
