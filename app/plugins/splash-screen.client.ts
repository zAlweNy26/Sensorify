import { SplashScreen } from '@capacitor/splash-screen'

async function hideSplash() {
  try {
    await SplashScreen.hide({ fadeOutDuration: 300 })
  }
  catch (error) {
    console.warn('[splash-screen] Failed to hide splash screen', error)
  }
}

export default defineNuxtPlugin({
  name: 'splash-screen',
  dependsOn: ['settings'],
  setup(nuxtApp) {
    const unregister = nuxtApp.hook('page:finish', () => {
      unregister()
      void hideSplash()
    })
  },
})
