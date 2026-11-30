<script setup lang="ts">
import { computed } from 'vue'
import { splitMath } from '@/domain/mathText'

const props = defineProps<{ text: string }>()

const segments = computed(() => splitMath(props.text))

// An equation stays on one line, unless it is too long for a phone and has to wrap.
const NO_WRAP_LIMIT = 28
</script>

<template>
  <span>
    <template v-for="(segment, i) in segments" :key="i">
      <span
        v-if="segment.math"
        class="font-medium tabular-nums"
        :class="segment.text.length <= NO_WRAP_LIMIT && 'whitespace-nowrap'"
        >{{ segment.text }}</span
      >
      <template v-else>{{ segment.text }}</template>
    </template>
  </span>
</template>
