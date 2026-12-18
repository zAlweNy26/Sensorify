<script setup lang="ts">
const { level } = defineProps<{
  level?: number
}>()

const BARS = 4

const filled = computed(() => isFiniteNumber(level)
  ? Math.round(level)
  : 0)
</script>

<template>
  <span class="inline-flex h-3 items-end gap-0.5">
    <span
      v-for="index in BARS"
      :key="index"
      class="w-1 rounded-sm"
      :class="index <= filled ? 'bg-primary' : 'bg-accented'"
      :style="{ height: `${(index / BARS) * 100}%` }"
    />
  </span>
</template>
