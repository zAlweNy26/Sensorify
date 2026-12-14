<script setup lang="ts">
const props = withDefaults(defineProps<{
  value: number
  label: string
  ticks?: number
}>(), {
  ticks: 22,
})

const filled = computed(() => {
  const percent = clampPercent(props.value)
  return Math.round((percent / 100) * props.ticks)
})
</script>

<template>
  <div
    class="flex gap-[3px]"
    role="progressbar"
    :aria-label="label"
    aria-valuemin="0"
    aria-valuemax="100"
    :aria-valuenow="Math.round(clampPercent(value))"
  >
    <span
      v-for="index in ticks"
      :key="index"
      class="h-6 flex-1 rounded-[3px]"
      :class="index <= filled ? 'bg-primary' : 'bg-accented'"
    />
  </div>
</template>
