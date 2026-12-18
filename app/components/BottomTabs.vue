<script setup lang="ts">
const { t } = useI18n()
const tabs = useNavTabs()

const items = computed(() => tabs.value.map(tab => ({
  ...tab,
  class: tab.active
    ? 'text-primary after:absolute after:top-0 after:left-1/2 after:h-0.5 after:w-5 after:-translate-x-1/2 after:rounded-full after:bg-primary'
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
      list: 'grid h-16 w-full grid-cols-3',
      item: 'h-full py-0',
      link: 'h-full w-full flex-col justify-center gap-0.5 px-0 py-0 text-sm font-medium',
      linkLeadingIcon: 'size-5',
    }"
    class="shrink-0 border-t border-muted bg-elevated pb-safe md:hidden landscape:hidden"
    :aria-label="t('nav.primary')"
  />
</template>
