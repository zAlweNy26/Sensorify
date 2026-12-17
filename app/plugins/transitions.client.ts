import { initTransitions, setNavigation } from '@capgo/capacitor-transitions/vue'
import { onNuxtReady } from '#app'

interface TransitionOutlet extends HTMLElement {
  getController?: () => {
    configure: (config: {
      respectReducedMotion?: boolean
    }) => void
  }
}

export default defineNuxtPlugin(() => {
  initTransitions({
    platform: 'auto',
    respectReducedMotion: true,
  })

  // Going to a page already visited looks like "back" to the outlet, but the browser history still grows.
  // Record it as a new step, or the iOS swipe previews one page and opens another.
  let position = window.history.state?.position
  useRouter().afterEach((to, from) => {
    const previous = position
    position = window.history.state?.position
    if (position > previous) {
      setNavigation('forward', to.path === from.meta.parent
        ? 'back'
        : 'forward')
    }
  })

  onNuxtReady(() => {
    const outlet = document.querySelector<TransitionOutlet>('cap-router-outlet')
    outlet?.getController?.().configure({
      respectReducedMotion: true,
    })
  })
})
