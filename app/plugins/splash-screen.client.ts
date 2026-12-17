import { SplashScreen } from '@capacitor/splash-screen'

function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined'
    && typeof window.matchMedia === 'function'
    && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

async function hideSplash() {
  try {
    await SplashScreen.hide({
      fadeOutDuration: prefersReducedMotion()
        ? 0
        : 300,
    })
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
