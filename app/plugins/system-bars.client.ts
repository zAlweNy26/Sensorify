import { SystemBars, SystemBarsStyle } from '@capacitor/core'

async function applyStyle(dark: boolean) {
  try {
    await SystemBars.setStyle({
      style: dark ? SystemBarsStyle.Dark : SystemBarsStyle.Light,
    })
  }
  catch (error) {
    console.warn('[system-bars] Failed to update system bars style', error)
  }
}

export default defineNuxtPlugin({
  name: 'system-bars',
  dependsOn: ['settings'],
  setup() {
    const colorMode = useColorMode()

    watch(
      () => colorMode.value === 'dark',
      dark => void applyStyle(dark),
      { immediate: true },
    )
  },
})
