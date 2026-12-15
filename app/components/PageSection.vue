<script setup lang="ts">
const props = withDefaults(defineProps<{
  title?: string
  aside?: string
}>(), {
  title: undefined,
  aside: undefined,
})

const hasHeader = computed(() => Boolean(props.title || props.aside))
</script>

<template>
  <UPageSection
    :ui="{
      container: 'flex flex-col gap-0 max-w-none px-0 py-0 sm:gap-0 sm:px-0 sm:py-0 lg:flex lg:flex-col lg:gap-0 lg:px-0 lg:py-0',
      wrapper: 'gap-0',
      header: hasHeader ? 'mb-1 flex items-baseline justify-between gap-3' : 'hidden',
    }"
  >
    <template #header>
      <h2 v-if="title" class="text-base font-semibold text-primary">
        {{ title }}
      </h2>
      <slot name="aside">
        <span v-if="aside" class="text-sm text-muted">{{ aside }}</span>
      </slot>
    </template>
    <slot />
  </UPageSection>
</template>
