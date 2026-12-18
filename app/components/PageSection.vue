<script setup lang="ts">
const { title, aside } = defineProps<{
  title?: string
  aside?: string
}>()

const hasHeader = computed(() => Boolean(title || aside))
</script>

<template>
  <section class="relative isolate flex flex-col">
    <div v-if="hasHeader" class="mb-1 flex items-baseline justify-between gap-3">
      <h2 v-if="title" class="text-base font-semibold text-primary">
        {{ title }}
      </h2>
      <slot name="aside">
        <span v-if="aside" class="text-sm text-muted">{{ aside }}</span>
      </slot>
    </div>
    <slot />
  </section>
</template>
