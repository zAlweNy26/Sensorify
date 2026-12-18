<script setup lang="ts">
defineProps<{
  label: string
  value?: string | number | null
  mono?: boolean
}>()
</script>

<template>
  <dl class="m-0 flex min-h-10 flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-muted py-1.5 text-base">
    <dt class="shrink-0 text-muted">
      {{ label }}
    </dt>
    <dd
      v-if="$slots.value"
      class="m-0 ml-auto flex min-w-0 flex-wrap items-center justify-end gap-2 text-right font-mono break-words text-default tabular-nums"
    >
      <slot name="value" />
    </dd>
    <dd
      v-else
      class="m-0 ml-auto min-w-0 text-right break-words text-default"
      :class="mono ? 'font-mono text-sm tabular-nums' : ''"
    >
      {{ cleanValue(value) }}
    </dd>
  </dl>
</template>
