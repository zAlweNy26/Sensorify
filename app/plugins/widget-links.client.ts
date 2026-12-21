import { App } from '@capacitor/app'
import { widgetRouteFromUrl } from '~/utils/widget-route'

export default defineNuxtPlugin({
  name: 'widget-links',
  setup() {
    const router = useRouter()

    // Widget shortcuts open a sensor page through the app's custom URL scheme. Other links are ignored.
    void App.addListener('appUrlOpen', ({ url }) => {
      const route = widgetRouteFromUrl(url)
      if (route !== null)
        void router.push(route).catch(cause => console.error('Widget link navigation failed', cause))
    })
  },
})
