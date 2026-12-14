<script setup lang="ts">
const props = withDefaults(defineProps<{
  title?: string
  aside?: string
}>(), {
  title: undefined,
  aside: undefined,
})

const hasHeader = computed(() => Boolean(props.title || props.aside))

const sectionUi = computed(() => ({
  root: 'mt-5 first:mt-1',
  container: 'flex flex-col gap-0 py-0 max-w-none px-0 sm:gap-0 sm:py-0 lg:flex lg:flex-col lg:gap-0 lg:py-0',
  wrapper: 'gap-0',
  header: hasHeader.value
    ? 'mb-1 flex items-baseline justify-between gap-3 px-4'
    : 'hidden',
}))
</script>

<template>
  <UPageSection :ui="sectionUi">
    <template #header>
      <h2 v-if="title" class="text-[13px] font-semibold tracking-[-0.005em] text-highlighted">
        {{ title }}
      </h2>
      <span v-if="aside" class="text-[11px] text-muted">{{ aside }}</span>
    </template>
    <slot />
  </UPageSection>
</template>
