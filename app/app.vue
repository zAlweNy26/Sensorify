<script setup lang="ts">
const { t, locale } = useI18n()
const colorMode = useColorMode()
const route = useRoute()

const themeColor = computed(() => (colorMode.value === 'dark'
  ? '#0b0e0c'
  : '#f2f5f3'))

const title = computed(() => {
  if (route.name === 'index')
    return t('app.name')

  if (String(route.name).startsWith('sensor-')) {
    const key = String(route.params.id)
    return sensorByKey(key)
      ? t(`sensors.${key}.title`)
      : t('sensor.title')
  }

  const sections: Record<string, string> = {
    system: 'system.title',
    battery: 'battery.title',
    connection: 'connection.title',
    missing: 'missing.title',
    settings: 'settings.title',
    privacy: 'privacy.title',
  }

  return t(sections[String(route.name)] ?? 'app.name')
})

useHead(() => ({
  title: title.value === t('app.name')
    ? title.value
    : `${title.value} · Sensorify`,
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
</script>

<template>
  <UApp>
    <a
      href="#main"
      class="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-50 focus:rounded-md focus:bg-elevated focus:px-3 focus:py-2 focus:text-sm focus:text-highlighted"
    >
      {{ t('nav.skip') }}
    </a>

    <div class="flex h-dvh w-full flex-col overflow-hidden bg-default pt-[env(safe-area-inset-top,0px)] pl-[env(safe-area-inset-left,0px)] pr-[env(safe-area-inset-right,0px)] landscape:flex-row md:flex-row">
      <NuxtRouteAnnouncer />
      <SideNav />
      <main
        id="main"
        tabindex="0"
        class="relative min-h-0 flex-1 overflow-hidden pb-0 landscape:pb-[env(safe-area-inset-bottom,0px)] md:pb-[env(safe-area-inset-bottom,0px)]"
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
      <BottomTabs />
    </div>
  </UApp>
</template>
