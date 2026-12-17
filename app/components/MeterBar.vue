<script setup lang="ts">
const { value } = defineProps<{
  value?: number | null
  label: string
}>()

// `null` renders the bar as indeterminate.
const percent = computed(() => isFiniteNumber(value)
  ? clampPercent(value)
  : null)
</script>

<template>
  <UProgress
    :model-value="percent"
    :max="100"
    :get-value-label="() => label"
    :ui="{ root: 'w-full', base: 'h-1.5' }"
  />
</template>
