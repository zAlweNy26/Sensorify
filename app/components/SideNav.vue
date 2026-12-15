<script setup lang="ts">
const { t } = useI18n()
const tabs = useNavTabs()

const items = computed(() => tabs.value.map(tab => ({
  ...tab,
  class: tab.active
    ? 'text-primary after:absolute after:start-0 after:top-1/2 after:h-5 after:w-0.5 after:-translate-y-1/2 after:rounded-full after:bg-primary'
    : 'text-dimmed',
})))
</script>

<template>
  <div class="hidden w-28 shrink-0 flex-col justify-center border-r border-muted bg-elevated landscape:flex md:flex">
    <UNavigationMenu
      :items="items"
      variant="link"
      orientation="vertical"
      :ui="{
        root: 'w-full',
        list: 'flex w-full flex-col gap-1 px-2 py-4',
        item: 'w-full',
        link: 'relative h-20 w-full flex-col justify-center gap-1 rounded-xl px-1 py-0 text-xs font-medium',
        linkLeadingIcon: 'size-5',
      }"
      class="w-full"
      :aria-label="t('nav.primary')"
    />
  </div>
</template>
