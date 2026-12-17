<script setup lang="ts">
defineProps<{
  to: string
  label: string
  value: string
  unit?: string
  detail?: string
  icon?: string
  /** For words rather than readings: uses the text font. */
  text?: boolean
}>()
</script>

<template>
  <NuxtLink
    :to="to"
    class="block min-w-0 border-muted px-3 py-2.5 transition-colors hover:bg-accented"
  >
    <span class="block truncate text-xs font-medium text-muted sm:text-sm">{{ label }}</span>
    <span v-if="text" class="mt-0.5 block truncate text-base font-medium text-primary">{{ value }}</span>
    <span v-else class="mt-0.5 flex items-baseline gap-px">
      <span class="font-mono text-lg font-medium tabular-nums text-primary">{{ value }}</span>
      <span v-if="unit" class="font-mono text-xs tabular-nums text-muted sm:text-sm">{{ unit }}</span>
    </span>
    <span class="mt-0.5 flex items-center gap-1 text-xs text-muted">
      <UIcon v-if="icon" :name="icon" class="size-3 shrink-0 text-app-warn" />
      <span class="truncate">{{ detail || '—' }}</span>
    </span>
  </NuxtLink>
</template>
