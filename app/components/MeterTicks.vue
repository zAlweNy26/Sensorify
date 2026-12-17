<script setup lang="ts">
const { value } = defineProps<{
  value: number
  label: string
}>()

const TICKS = 22

const percent = computed(() => clampPercent(value))
const filled = computed(() => Math.round((percent.value / 100) * TICKS))
</script>

<template>
  <div
    class="flex gap-1"
    role="progressbar"
    :aria-label="label"
    aria-valuemin="0"
    aria-valuemax="100"
    :aria-valuenow="Math.round(percent)"
  >
    <span
      v-for="index in TICKS"
      :key="index"
      class="h-6 flex-1 rounded-sm"
      :class="index <= filled ? 'bg-primary' : 'bg-accented'"
    />
  </div>
</template>
