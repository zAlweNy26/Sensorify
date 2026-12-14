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
  <div class="flex min-h-[38px] items-center justify-between gap-4 border-b border-muted px-4 text-[13px]">
    <span class="shrink-0 text-muted">{{ label }}</span>
    <span
      v-if="$slots.value"
      class="flex min-w-0 items-center justify-end gap-2 text-right text-default"
      :class="{ num }"
    >
      <slot name="value" />
    </span>
    <span
      v-else
      class="min-w-0 truncate text-right text-default"
      :class="mono ? 'num text-[12px]' : ''"
    >
      {{ value ?? '—' }}
    </span>
  </div>
</template>
