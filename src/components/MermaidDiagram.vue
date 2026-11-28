<script setup lang="ts">
import { useDark } from '@vueuse/core'
import { ref, watch } from 'vue'
import { renderDiagram } from '@/lib/mermaid'

const props = defineProps<{ source: string }>()

const isDark = useDark()
// Mermaid sanitizes its own output (strict security level), and the source ships with the app,
// so the SVG is rendered with v-html.
const svg = ref('')
const failed = ref(false)
let latest = 0

// Redraw when the theme flips; ignore a result that a newer draw has replaced.
watch(
  [() => props.source, isDark],
  async ([source, dark]) => {
    latest += 1
    const run = latest
    failed.value = false
    try {
      const drawn = await renderDiagram(source, dark)
      if (run === latest) svg.value = drawn
    } catch {
      if (run === latest) failed.value = true
    }
  },
  { immediate: true },
)
</script>

<template>
  <p v-if="failed" role="status" class="text-sm text-slate-600 dark:text-slate-400">
    The diagram could not be drawn.
  </p>
  <div v-else-if="svg" class="overflow-x-auto [&_svg]:mx-auto" data-testid="diagram" v-html="svg" />
  <p v-else role="status" class="text-sm text-slate-600 dark:text-slate-400">
    Drawing the diagram…
  </p>
</template>
