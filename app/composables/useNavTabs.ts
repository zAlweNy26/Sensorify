export function useNavTabs() {
  const { t } = useI18n()
  const route = useRoute()

  // A page without a parent is a tab itself. The matched path has no trailing slash.
  const activePath = computed(() => route.meta.parent ?? route.matched[0]?.path)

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
      const active = tab.to === activePath.value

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
