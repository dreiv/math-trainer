<script setup lang="ts">
import { computed } from 'vue'
import { renderMarkdown } from '@/lib/markdown'

const props = defineProps<{ markdown: string }>()

// The markdown is the app's own guide, not user input, so rendering it as HTML is safe.
const html = computed(() => renderMarkdown(props.markdown))
</script>

<template>
  <div class="guide-prose" v-html="html" />
</template>
