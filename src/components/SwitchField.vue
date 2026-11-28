<script setup lang="ts">
import { SwitchRoot, SwitchThumb } from 'reka-ui'
import { useId } from 'vue'

defineProps<{ label: string; description?: string }>()
const model = defineModel<boolean>({ default: false })
const id = useId()
</script>

<template>
  <div class="flex items-center justify-between gap-4">
    <div>
      <label :for="id" class="font-medium">{{ label }}</label>
      <p v-if="description" class="text-sm text-slate-600 dark:text-slate-400">{{ description }}</p>
    </div>
    <SwitchRoot
      :id="id"
      v-model="model"
      class="relative h-6 w-11 shrink-0 rounded-full bg-slate-300 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 data-[state=checked]:bg-indigo-600 dark:bg-slate-600 dark:focus-visible:outline-indigo-400 dark:data-[state=checked]:bg-indigo-500"
    >
      <SwitchThumb
        class="block size-5 translate-x-0.5 rounded-full bg-white shadow transition-transform data-[state=checked]:translate-x-[22px]"
      />
    </SwitchRoot>
  </div>
</template>
