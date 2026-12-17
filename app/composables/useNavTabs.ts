export function useNavTabs() {
  const { t } = useI18n()
  const route = useRoute()

  const homeRoutes = [
    '/',
    '/system',
    '/camera',
    '/battery',
    '/connection',
    '/sound',
    '/gps',
  ]

  function isActive(to: string): boolean {
    if (to === '/')
      return homeRoutes.includes(route.path) || route.path.startsWith('/sensor/')

    if (to === '/settings')
      return route.path === '/settings' || route.path.startsWith('/settings/') || route.path === '/privacy'

    return route.path === to || route.path.startsWith(`${to}/`)
  }

  return computed(() => {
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
      }
    })
  })
}
