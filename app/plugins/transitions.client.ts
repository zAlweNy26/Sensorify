import { initTransitions } from '@capgo/capacitor-transitions/vue'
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

  onNuxtReady(() => {
    const outlet = document.querySelector<TransitionOutlet>('cap-router-outlet')
    outlet?.getController?.().configure({
      respectReducedMotion: true,
    })
  })
})
