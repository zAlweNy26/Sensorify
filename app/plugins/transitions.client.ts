import { initTransitions, setNavigation } from '@capgo/capacitor-transitions/vue'
import { onNuxtReady } from '#app'

interface TransitionOutlet extends HTMLElement {
  getController?: () => {
    configure: (config: {
      respectReducedMotion?: boolean
    }) => void
  }
}

/** Vue Router keeps the index of each history entry in `history.state.position`. */
function historyPosition(): number | undefined {
  return (window.history.state as { position?: number } | null)?.position
}

export default defineNuxtPlugin(() => {
  initTransitions({
    platform: 'auto',
    respectReducedMotion: true,
  })

  // Going to a page already visited looks like "back" to the outlet, but the browser history still grows.
  // Record it as a new step, or the iOS swipe previews one page and opens another.
  let position = historyPosition()
  useRouter().afterEach((to, from) => {
    const previous = position
    position = historyPosition()
    if (position !== undefined && previous !== undefined && position > previous) {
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
