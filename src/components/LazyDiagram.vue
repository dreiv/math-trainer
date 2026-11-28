<script setup lang="ts">
import { useIntersectionObserver } from '@vueuse/core'
import { computed, ref, useTemplateRef } from 'vue'
import MermaidDiagram from './MermaidDiagram.vue'

defineProps<{ source: string }>()

// Mermaid is slow on a phone, and the guide has many diagrams: draw one only when it is near the
// screen. The box keeps a minimum height so the text below does not jump much when it appears.
const box = useTemplateRef<HTMLElement>('box')
const near = ref(false)
const { isSupported, stop } = useIntersectionObserver(
  box,
  (entries) => {
    if (entries.some((e) => e.isIntersecting)) {
      near.value = true
      stop()
    }
  },
  { rootMargin: '600px 0px' },
)
const show = computed(() => near.value || !isSupported.value)
</script>

<template>
  <div ref="box" class="min-h-40">
    <MermaidDiagram v-if="show" :source="source" />
  </div>
</template>
