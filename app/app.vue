<script setup lang="ts">
const { t, locale } = useI18n()
const colorMode = useColorMode()
const route = useRoute()
const main = ref<HTMLElement>()

const themeColor = computed(() => (colorMode.value === 'dark'
  ? '#0b0d10'
  : '#f2f5f7'))

useHead(() => ({
  meta: [
    { charset: 'utf-8' },
    { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' },
    { key: 'theme-color', name: 'theme-color', content: themeColor.value },
  ],
  link: [
    { rel: 'icon', href: '/favicon.ico' },
  ],
  htmlAttrs: {
    lang: locale.value,
  },
}))

watch(() => route.fullPath, async () => {
  await nextTick()
  main.value?.scrollTo({ top: 0 })
})
</script>

<template>
  <UApp>
    <a
      href="#main"
      class="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-50 focus:rounded-md focus:bg-elevated focus:px-3 focus:py-2 focus:text-sm focus:text-highlighted"
    >
      {{ t('nav.skip') }}
    </a>

    <div class="mx-auto flex h-dvh w-full max-w-[680px] flex-col overflow-hidden bg-default lg:border-x lg:border-muted">
      <NuxtRouteAnnouncer />
      <AppBar />
      <main
        id="main"
        ref="main"
        tabindex="0"
        class="min-h-0 flex-1 overflow-y-auto overscroll-contain"
      >
        <NuxtPage :transition="{ name: 'page', mode: 'out-in' }" />
      </main>
      <BottomTabs />
    </div>
  </UApp>
</template>
