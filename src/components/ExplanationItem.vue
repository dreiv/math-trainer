<script setup lang="ts">
import { ChevronDown } from '@lucide/vue'
import { AccordionContent, AccordionHeader, AccordionItem, AccordionTrigger } from 'reka-ui'

defineProps<{ value: string; title: string }>()
</script>

<template>
  <AccordionItem
    :value="value"
    class="border-t border-slate-200 first:border-t-0 dark:border-slate-800"
  >
    <AccordionHeader as="h2">
      <AccordionTrigger
        class="group flex w-full items-center justify-between gap-3 rounded-xl px-4 py-3 text-left font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 dark:focus-visible:outline-indigo-400"
      >
        <span>{{ title }}</span>
        <ChevronDown
          class="size-4 shrink-0 transition-transform group-data-[state=open]:rotate-180"
          aria-hidden="true"
        />
      </AccordionTrigger>
    </AccordionHeader>
    <AccordionContent class="px-4 pt-1 pb-5">
      <slot />
    </AccordionContent>
  </AccordionItem>
</template>
