import { initTransitions } from '@capgo/capacitor-transitions/vue'
import { onNuxtReady } from '#app'

interface TransitionOutlet extends HTMLElement {
  getController?: () => {
    configure: (config: {
      detectPlatform?: () => 'ios'
      respectReducedMotion?: boolean
    }) => void
  }
}

export default defineNuxtPlugin(() => {
  initTransitions({
    platform: 'auto',
    respectReducedMotion: false,
  })

  onNuxtReady(() => {
    const outlet = document.querySelector<TransitionOutlet>('cap-router-outlet')
    outlet?.getController?.().configure({
      detectPlatform: () => 'ios',
      respectReducedMotion: false,
    })
  })
})
