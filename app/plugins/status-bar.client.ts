import { StatusBar, Style } from '@capacitor/status-bar'

async function applyOverlay() {
  try {
    await StatusBar.setOverlaysWebView({ overlay: true })
  }
  catch (error) {
    console.warn('[status-bar] Failed to overlay web view', error)
  }
}

async function applyStyle(dark: boolean) {
  try {
    await StatusBar.setStyle({
      style: dark ? Style.Dark : Style.Light,
    })
  }
  catch (error) {
    console.warn('[status-bar] Failed to update status bar style', error)
  }
}

export default defineNuxtPlugin({
  name: 'status-bar',
  dependsOn: ['settings'],
  setup() {
    const colorMode = useColorMode()

    void applyOverlay()
    watch(
      () => colorMode.value,
      dark => void applyStyle(dark === 'dark'),
      { immediate: true },
    )
  },
})
