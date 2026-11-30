<script setup lang="ts">
import { useDark } from '@vueuse/core'
import { computed, ref, watch } from 'vue'
import { renderDiagram } from '@/lib/mermaid'

const props = withDefaults(
  defineProps<{
    source: string
    /**
     * Mermaid shrinks a wide diagram to fit. With a minimum scale, such as 0.7, it stops shrinking
     * there and the diagram scrolls sideways, so its text stays readable on a phone.
     */
    minScale?: number
  }>(),
  { minScale: 0 },
)

const isDark = useDark()
// Mermaid sanitizes its own output (strict security level), and the source ships with the app,
// so the SVG is rendered with v-html.
const svg = ref('')
const failed = ref(false)
let latest = 0

// The diagram's own width, read from its `viewBox`, and the narrowest it may be drawn.
const minWidth = computed(() => {
  const width = Number(/viewBox="[-\d.]+ [-\d.]+ ([\d.]+)/.exec(svg.value)?.[1])
  return props.minScale > 0 && width > 0 ? `${Math.round(width * props.minScale)}px` : undefined
})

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
  <div v-else-if="svg" class="overflow-x-auto" data-testid="diagram">
    <div class="[&_svg]:mx-auto" :style="{ minWidth }" v-html="svg" />
  </div>
  <p v-else role="status" class="text-sm text-slate-600 dark:text-slate-400">
    Drawing the diagram…
  </p>
</template>
