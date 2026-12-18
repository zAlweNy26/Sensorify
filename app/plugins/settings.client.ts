import type { Ref } from 'vue'
import type { PreferenceName, SettingsStorage } from '~/utils/settings'
import { Preferences } from '@capacitor/preferences'

const storage: SettingsStorage = {
  get: async key => (await Preferences.get({ key })).value,
  set: async (key, value) => {
    await Preferences.set({ key, value })
  },
}

export default defineNuxtPlugin({
  name: 'settings',
  dependsOn: ['i18n:plugin'],
  enforce: 'post',
  async setup(nuxtApp) {
    const i18n = nuxtApp.$i18n
    const colorMode = useColorMode()
    const preferences = usePreferences()

    const locales = i18n.locales.value.map(item => item.code)
    const browserLocale = locales.find(code => code === i18n.getBrowserLocale())

    await Promise.all([
      bindSetting(storage, {
        name: 'colorMode',
        values: COLOR_MODES,
        default: 'system',
        source: () => colorMode.preference as (typeof COLOR_MODES)[number],
        apply: (value) => {
          colorMode.preference = value
        },
      }),
      bindSetting(storage, {
        name: 'locale',
        values: locales,
        default: browserLocale ?? i18n.defaultLocale,
        source: i18n.locale,
        apply: async value => i18n.setLocale(value),
      }),
      ...(Object.keys(PREFERENCES) as PreferenceName[]).map(async (name) => {
        const preference = preferences[name] as Ref<string | number | boolean>
        return bindSetting<string | number | boolean>(storage, {
          ...PREFERENCES[name],
          name,
          source: preference,
          apply: (value) => {
            preference.value = value
          },
        })
      }),
    ])
  },
})
