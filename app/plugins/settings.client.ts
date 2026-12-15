import { Preferences } from '@capacitor/preferences'
import { usePreferences } from '~/composables/usePreferences'
import { initializeSettings, LEGACY_SETTINGS_KEYS } from '~/utils/settings'

export default defineNuxtPlugin({
  name: 'settings',
  dependsOn: ['i18n:plugin'],
  enforce: 'post',
  async setup(nuxtApp) {
    const i18n = nuxtApp.$i18n
    const colorMode = useColorMode()
    const { unitSystem, chartWindow, samplingRate, keepAwake, lockOrientation, demoMode } = usePreferences()
    const legacyLocaleCookie = useCookie<string | null>(LEGACY_SETTINGS_KEYS.localeCookie)

    await initializeSettings(
      {
        get: async key => (await Preferences.get({ key })).value,
        set: async (key, value) => {
          await Preferences.set({ key, value })
        },
      },
      {
        setColorMode: (value) => {
          colorMode.preference = value
        },
        setLocale: locale => i18n.setLocale(locale as Parameters<typeof i18n.setLocale>[0]),
        setUnitSystem: (value) => {
          unitSystem.value = value
        },
        setChartWindow: (value) => {
          chartWindow.value = value
        },
        setSamplingRate: (value) => {
          samplingRate.value = value
        },
        setKeepAwake: (value) => {
          keepAwake.value = value
        },
        setLockOrientation: (value) => {
          lockOrientation.value = value
        },
        setDemoMode: (value) => {
          demoMode.value = value
        },
        getBrowserLocale: () => i18n.getBrowserLocale(),
        getSupportedLocales: () => i18n.locales.value.map(item => item.code),
        getDefaultLocale: () => i18n.defaultLocale,
        watchColorMode: (callback) => {
          watch(() => colorMode.preference, callback)
        },
        watchLocale: (callback) => {
          watch(() => i18n.locale.value, callback)
        },
        watchUnitSystem: (callback) => {
          watch(() => unitSystem.value, callback)
        },
        watchChartWindow: (callback) => {
          watch(() => String(chartWindow.value), callback)
        },
        watchSamplingRate: (callback) => {
          watch(() => samplingRate.value, callback)
        },
        watchKeepAwake: (callback) => {
          watch(() => String(keepAwake.value), callback)
        },
        watchLockOrientation: (callback) => {
          watch(() => String(lockOrientation.value), callback)
        },
        watchDemoMode: (callback) => {
          watch(() => String(demoMode.value), callback)
        },
      },
      {
        getColorMode: () => window.localStorage.getItem(LEGACY_SETTINGS_KEYS.colorMode),
        clearColorMode: () => window.localStorage.removeItem(LEGACY_SETTINGS_KEYS.colorMode),
        getLocale: () => legacyLocaleCookie.value ?? null,
        clearLocale: () => {
          legacyLocaleCookie.value = null
        },
      },
    )
  },
})
