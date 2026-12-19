import type { PreferenceName, PreferenceValue } from '~/utils/settings'

function usePreference<Name extends PreferenceName>(name: Name) {
  return useState<PreferenceValue<Name>>(`settings.${name}`, () => PREFERENCES[name].default)
}

export function usePreferences() {
  return {
    unitSystem: usePreference('unitSystem'),
    chartWindow: usePreference('chartWindow'),
    samplingRate: usePreference('samplingRate'),
    keepAwake: usePreference('keepAwake'),
    lockOrientation: usePreference('lockOrientation'),
    chartStats: usePreference('chartStats'),
    /** Whether every page shows sample data: only with `?demo` in development. */
    demo: computed(isDemoMode),
  }
}
