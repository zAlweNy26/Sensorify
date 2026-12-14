<script setup lang="ts">
import type { NavigationMenuItem } from '@nuxt/ui'

const { t } = useI18n()
const colorMode = useColorMode()
const route = useRoute()

const color = computed(() => (colorMode.value === 'dark'
  ? 'dark'
  : 'white'))

const title = computed(() => {
  const routeName = String(route.name)
  return routeName.startsWith('sensor')
    ? t(`sensors.${route.params.id}.title`)
    : t(`sections.${routeName}.title`)
})

const items = computed<NavigationMenuItem[]>(() => [
  {
    label: t('sections.missing.title'),
    to: '/missing',
    icon: 'i-ph-warning',
    active: route.path.startsWith('/missing'),
    ui: { linkLeadingIcon: 'text-error' },
  },
  {
    label: t('label.review'),
    to: 'https://play.google.com/store/apps/details?id=it.alwe.sensorify',
    icon: 'i-ph-star',
    target: '_blank',
    ui: { linkLeadingIcon: 'text-warning' },
  },
  {
    label: t('sections.settings.title'),
    icon: 'i-ph-gear',
    to: '/settings',
    active: route.path.startsWith('/settings'),
  },
  {
    label: t('sections.credits.title'),
    to: '/credits',
    icon: 'i-ph-users',
    active: route.path.startsWith('/credits'),
  },
  {
    label: t('sections.privacy.title'),
    to: '/privacy',
    icon: 'i-ph-lock',
    active: route.path.startsWith('/privacy'),
  },
])

useHead({
  meta: [
    { charset: 'utf-8' },
    { name: 'viewport', content: 'width=device-width, initial-scale=1' },
    { key: 'theme-color', name: 'theme-color', content: color },
  ],
  link: [
    { rel: 'icon', href: '/favicon.ico' },
  ],
  htmlAttrs: {
    lang: 'en',
  },
})
</script>

<template>
  <Html class="overflow-x-hidden text-[20px]">
    <Body class="font-sans antialiased">
      <UApp>
        <NuxtLoadingIndicator />
        <UHeader
          title="Sensorify"
          mode="drawer"
          :toggle="{
            variant: 'ghost',
            class: 'text-inverted',
            color: 'primary',
          }"
          :ui="{
            root: 'bg-primary text-inverted',
            center: 'flex',
            toggle: 'lg:inline-flex',
            content: 'lg:flex',
            overlay: 'lg:flex',
            container: 'px-2 sm:px-4',
          }"
        >
          <template #title>
            <SvgoLogo filled class="h-6 w-auto" />
          </template>
          <h1 class="text-lg font-heading font-bold">
            {{ title }}
          </h1>
          <template #body>
            <UNavigationMenu :items orientation="vertical" />
          </template>
        </UHeader>
        <UMain class="relative p-4">
          <NuxtLayout>
            <NuxtPage />
          </NuxtLayout>
        </UMain>
        <UFooter />
      </UApp>
    </Body>
  </Html>
</template>
