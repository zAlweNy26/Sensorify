import type { PreferenceName, PreferenceValue } from '~/utils/settings'

function usePreference<Name extends PreferenceName>(name: Name) {
  return useState<PreferenceValue<Name>>(`settings.${name}`, () => PREFERENCES[name].default)
}

export function usePreferences() {
  const demoMode = usePreference('demoMode')

  return {
    unitSystem: usePreference('unitSystem'),
    chartWindow: usePreference('chartWindow'),
    samplingRate: usePreference('samplingRate'),
    keepAwake: usePreference('keepAwake'),
    lockOrientation: usePreference('lockOrientation'),
    demoMode,
    /** Whether to show sample data: the saved setting, or `?demo` in development. */
    demo: computed(() => demoMode.value || isDemoMode()),
  }
}
