<script setup lang="ts">
const { t, locale } = useI18n()
const colorMode = useColorMode()
const route = useRoute()
const { bannerOffset } = useAds()

const themeColor = computed(() => (colorMode.value === 'dark'
  ? '#0b0e0c'
  : '#f2f5f3'))

const title = computed(() => {
  const sensor = sensorByKey(String(route.params.id))
  return sensor
    ? t(`sensors.${sensor.key}.title`)
    : t(route.meta.titleKey ?? 'app.name')
})

useHead(() => ({
  title: title.value === t('app.name')
    ? title.value
    : `${title.value} · Sensorify`,
  meta: [
    { charset: 'utf-8' },
    { key: 'theme-color', name: 'theme-color', content: themeColor.value },
  ],
  link: [
    { rel: 'icon', href: '/favicon.ico' },
  ],
  htmlAttrs: {
    lang: locale.value,
  },
}))
</script>

<template>
  <UApp :toaster="{ position: 'top-center', ui: { viewport: 'top-safe-offset-4' } }">
    <a
      href="#main"
      class="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-elevated focus:px-3 focus:py-2 focus:text-sm focus:text-highlighted"
    >
      {{ t('nav.skip') }}
    </a>

    <!-- The top ad banner is a native view over the app: move everything below it. -->
    <div
      class="relative flex h-dvh w-full flex-col overflow-hidden bg-default pt-[calc(env(safe-area-inset-top)_+_var(--banner-offset,0px))] px-safe"
      :style="{ '--banner-offset': `${bannerOffset}px` }"
    >
      <NuxtRouteAnnouncer />
      <h1 class="sr-only">
        {{ title }}
      </h1>
      <div class="flex min-h-0 flex-1 overflow-hidden md:flex-row landscape:flex-row">
        <SideNav />
        <main
          id="main"
          tabindex="0"
          class="relative isolate min-h-0 flex-1 overflow-hidden pb-0 md:pb-safe landscape:pb-safe"
        >
          <cap-router-outlet platform="auto" swipe-gesture="auto">
            <NuxtPage v-slot="{ Component, route: pageRoute }">
              <cap-page :key="pageRoute.fullPath">
                <cap-content>
                  <NuxtLayout>
                    <component :is="Component" />
                  </NuxtLayout>
                </cap-content>
              </cap-page>
            </NuxtPage>
          </cap-router-outlet>
        </main>
      </div>
      <BottomTabs />
    </div>
  </UApp>
</template>
