<script setup lang="ts">
const { t } = useI18n()
const route = useRoute()

const homeRoutes = [
  '/',
  '/system',
  '/battery',
  '/connection',
]

function isActive(to: string): boolean {
  if (to === '/')
    return homeRoutes.includes(route.path) || route.path.startsWith('/sensor/')

  return route.path === to || route.path.startsWith(`${to}/`)
}

const tabs = computed(() => {
  const items = [
    {
      to: '/',
      label: t('nav.home'),
      icon: 'i-ph-house',
      activeIcon: 'i-ph-house-fill',
    },
    {
      to: '/missing',
      label: t('nav.missing'),
      icon: 'i-ph-warning-circle',
      activeIcon: 'i-ph-warning-circle-fill',
    },
    {
      to: '/settings',
      label: t('nav.settings'),
      icon: 'i-ph-gear-six',
      activeIcon: 'i-ph-gear-six-fill',
    },
  ]

  return items.map((tab) => {
    const active = isActive(tab.to)

    return {
      'to': tab.to,
      'label': tab.label,
      'icon': active ? tab.activeIcon : tab.icon,
      'active': active,
      'aria-current': active ? 'page' : undefined,
      'class': active
        ? 'text-primary after:absolute after:top-0 after:left-1/2 after:h-0.5 after:w-5 after:-translate-x-1/2 after:rounded-full after:bg-primary'
        : 'text-dimmed',
    }
  })
})
</script>

<template>
  <UNavigationMenu
    :items="tabs"
    variant="link"
    :ui="{
      root: 'w-full [&>div]:w-full',
      list: 'grid h-16 w-full grid-cols-3',
      item: 'h-full py-0',
      link: 'h-full w-full flex-col justify-center gap-0.5 px-0 py-0 text-sm font-medium',
      linkLeadingIcon: 'size-5',
    }"
    class="shrink-0 border-t border-muted bg-elevated pb-[env(safe-area-inset-bottom,0px)]"
    :aria-label="t('nav.primary')"
  />
</template>
