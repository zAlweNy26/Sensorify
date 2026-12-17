<script setup lang="ts">
const { t, locale } = useI18n()
const colorMode = useColorMode()
const route = useRoute()
const router = useRouter()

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
    camera: 'camera.title',
    gps: 'gps.title',
    battery: 'battery.title',
    connection: 'connection.title',
    sound: 'sound.title',
    missing: 'missing.title',
    settings: 'settings.title',
    privacy: 'privacy.title',
  }

  return t(sections[String(route.name)] ?? 'app.name')
})

const showAppBar = computed(() => !['/', '/missing', '/settings'].includes(route.path))

const parentRoute = computed(() => {
  if (route.path.startsWith('/sensor/') || [
    '/battery',
    '/connection',
    '/system',
    '/camera',
    '/gps',
  ].includes(route.path))
    return '/'
  if (route.path === '/privacy')
    return '/settings'
  return null
})

function toggleTheme() {
  colorMode.preference = colorMode.value === 'dark'
    ? 'light'
    : 'dark'
}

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
  <UApp>
    <a
      href="#main"
      class="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-50 focus:rounded-md focus:bg-elevated focus:px-3 focus:py-2 focus:text-sm focus:text-highlighted"
    >
      {{ t('nav.skip') }}
    </a>

    <div class="flex h-dvh w-full flex-col overflow-hidden bg-default pt-[env(safe-area-inset-top,0px)] pl-[env(safe-area-inset-left,0px)] pr-[env(safe-area-inset-right,0px)]">
      <NuxtRouteAnnouncer />
      <header v-if="showAppBar" class="flex h-14 shrink-0 items-center border-b border-muted bg-elevated">
        <div class="mx-auto flex w-full max-w-5xl items-center gap-1 px-2">
          <UButton
            v-if="parentRoute"
            icon="i-ph-caret-left"
            color="neutral"
            variant="ghost"
            square
            class="min-h-11 min-w-11 rounded-lg p-0 text-default"
            :aria-label="t('nav.back')"
            @click="router.push(parentRoute)"
          />
          <h1 class="min-w-0 flex-1 truncate text-lg font-semibold text-highlighted">
            {{ title }}
          </h1>
          <UButton
            :icon="colorMode.value === 'dark' ? 'i-ph-sun' : 'i-ph-moon'"
            color="neutral"
            variant="ghost"
            square
            class="min-h-11 min-w-11 rounded-lg p-0 text-default"
            :aria-label="t('theme.toggle')"
            @click="toggleTheme"
          />
        </div>
      </header>
      <div class="flex min-h-0 flex-1 overflow-hidden landscape:flex-row md:flex-row">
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
      </div>
      <BottomTabs />
    </div>
  </UApp>
</template>
