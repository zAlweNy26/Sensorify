<script setup lang="ts">
withDefaults(defineProps<{
  label: string
  value?: string | number | null
  mono?: boolean
}>(), {
  value: null,
  mono: false,
})
</script>

<template>
  <div class="flex min-h-10 flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-muted py-1.5 text-base">
    <span class="shrink-0 text-muted">{{ label }}</span>
    <span
      v-if="$slots.value"
      class="ml-auto flex min-w-0 items-center justify-end gap-2 font-mono text-right tabular-nums text-default"
    >
      <slot name="value" />
    </span>
    <span
      v-else
      class="ml-auto min-w-0 truncate text-right text-default"
      :class="mono ? 'font-mono text-sm tabular-nums' : ''"
    >
      {{ cleanValue(value) }}
    </span>
  </div>
</template>
