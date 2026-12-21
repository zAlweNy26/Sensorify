<script setup lang="ts">
const { t } = useI18n()
const tabs = useNavTabs()

const items = computed(() => tabs.value.map(tab => ({
  ...tab,
  class: tab.active
    ? 'bg-primary/10 text-primary'
    : 'text-dimmed',
})))
</script>

<template>
  <UNavigationMenu
    :items="items"
    variant="link"
    :ui="{
      // reka-ui wraps the list in an unstyled div with no `ui` slot; `*:` sizes it.
      root: 'w-full *:w-full',
      list: 'grid h-16 w-full grid-cols-3 gap-1 p-1.5',
      item: 'h-full py-0',
      link: 'h-full w-full flex-col justify-center gap-0.5 rounded-full px-0 py-0 text-sm font-medium',
      linkLeadingIcon: 'size-5',
    }"
    class="absolute inset-x-safe-offset-3 bottom-safe-offset-3 z-10 w-auto rounded-full border border-muted bg-elevated/50 backdrop-blur-md md:hidden landscape:hidden"
    :aria-label="t('nav.primary')"
  />
</template>
