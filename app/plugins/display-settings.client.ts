import { KeepAwake } from '@capacitor-community/keep-awake'
import { ScreenOrientation } from '@capacitor/screen-orientation'
import { usePreferences } from '~/composables/usePreferences'

async function applyKeepAwake(enabled: boolean) {
  try {
    if (enabled)
      await KeepAwake.keepAwake()
    else
      await KeepAwake.allowSleep()
  }
  catch (error) {
    console.warn('[display-settings] Failed to update keep awake', error)
  }
}

async function applyLockOrientation(enabled: boolean) {
  try {
    if (enabled) {
      const { type } = await ScreenOrientation.orientation()
      await ScreenOrientation.lock({ orientation: type })
    }
    else
      await ScreenOrientation.unlock()
  }
  catch (error) {
    console.warn('[display-settings] Failed to update screen orientation lock', error)
  }
}

export default defineNuxtPlugin({
  name: 'display-settings',
  dependsOn: ['settings'],
  setup() {
    const { keepAwake, lockOrientation } = usePreferences()

    if (keepAwake.value)
      void applyKeepAwake(true)
    if (lockOrientation.value)
      void applyLockOrientation(true)

    watch(keepAwake, (enabled) => {
      void applyKeepAwake(enabled)
    })
    watch(lockOrientation, (enabled) => {
      void applyLockOrientation(enabled)
    })
  },
})
