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
  <dl class="m-0 flex min-h-10 flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-muted py-1.5 text-base">
    <dt class="shrink-0 text-muted">
      {{ label }}
    </dt>
    <dd
      v-if="$slots.value"
      class="m-0 ml-auto flex min-w-0 flex-wrap items-center justify-end gap-2 break-words font-mono text-right tabular-nums text-default"
    >
      <slot name="value" />
    </dd>
    <dd
      v-else
      class="m-0 ml-auto min-w-0 break-words text-right text-default"
      :class="mono ? 'font-mono text-sm tabular-nums' : ''"
    >
      {{ cleanValue(value) }}
    </dd>
  </dl>
</template>
