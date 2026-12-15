import { initTransitions } from '@capgo/capacitor-transitions/vue'

export default defineNuxtPlugin(() => {
  initTransitions({ platform: 'auto' })
})
