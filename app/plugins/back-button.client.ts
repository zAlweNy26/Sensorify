import { App } from '@capacitor/app'

export default defineNuxtPlugin({
  name: 'back-button',
  setup() {
    const router = useRouter()

    // Android only. Without a listener the App plugin ignores back on the first page, so the app could not be left.
    void App.addListener('backButton', ({ canGoBack }) => {
      if (canGoBack)
        router.back()
      else
        void App.minimizeApp()
    })
  },
})
