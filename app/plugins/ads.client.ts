export default defineNuxtPlugin({
  name: 'ads',
  dependsOn: ['splash-screen'],
  setup(nuxtApp) {
    const { start } = useAds()
    // The consent form opens over the app, so wait until the splash screen is gone.
    const unregister = nuxtApp.hook('page:finish', () => {
      unregister()
      void start()
    })
  },
})
