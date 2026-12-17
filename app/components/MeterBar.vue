<script setup lang="ts">
const props = withDefaults(defineProps<{
  value?: number | null
  label: string
}>(), {
  value: null,
})

const percent = computed(() => {
  if (props.value === null || props.value === undefined || !Number.isFinite(props.value))
    return null
  return clampPercent(props.value)
})
</script>

<template>
  <UProgress
    :model-value="percent"
    :max="100"
    :get-value-label="() => label"
    :ui="{ root: 'w-full', base: 'h-1.5' }"
  />
</template>
