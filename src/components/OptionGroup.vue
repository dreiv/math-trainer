<script setup lang="ts" generic="T extends string | number">
import { ToggleGroupItem, ToggleGroupRoot } from 'reka-ui'
import { useId } from 'vue'

const props = defineProps<{ label: string; options: readonly { value: T; label: string }[] }>()
const model = defineModel<T>({ required: true })
const labelId = useId()

/** A single-select toggle group reports an empty value when the active item is pressed again: ignore it. */
function select(value: unknown): void {
  const match = props.options.find((option) => String(option.value) === value)
  if (match) model.value = match.value
}
</script>

<template>
  <div>
    <p :id="labelId" class="mb-1.5 text-sm font-medium">{{ label }}</p>
    <ToggleGroupRoot
      type="single"
      :model-value="String(model)"
      :aria-labelledby="labelId"
      class="inline-flex flex-wrap gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800"
      @update:model-value="select"
    >
      <ToggleGroupItem
        v-for="option in options"
        :key="String(option.value)"
        :value="String(option.value)"
        class="rounded-md px-3 py-1.5 text-sm transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-indigo-600 data-[state=on]:bg-indigo-600 data-[state=on]:font-semibold data-[state=on]:text-white dark:hover:bg-slate-700 dark:focus-visible:outline-indigo-400 dark:data-[state=on]:bg-indigo-500 dark:data-[state=on]:text-slate-950"
      >
        {{ option.label }}
      </ToggleGroupItem>
    </ToggleGroupRoot>
  </div>
</template>
