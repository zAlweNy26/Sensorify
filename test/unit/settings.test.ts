import type { ColorModePreference, SettingsController, SettingsStorage } from '../../app/utils/settings'
import { describe, expect, it, vi } from 'vitest'
import { initializeSettings, resolveSettings, SETTINGS_KEYS } from '../../app/utils/settings'

const supportedLocales = ['en', 'it', 'es', 'fr', 'de']

describe('resolveSettings', () => {
  it('uses stored preferences over legacy values and browser locale', () => {
    expect(resolveSettings({
      colorMode: 'dark',
      locale: 'it',
      unitSystem: 'imperial',
      chartWindow: '30000',
      samplingRate: 'fast',
      keepAwake: 'true',
      lockOrientation: 'false',
      demoMode: 'true',
      legacyColorMode: 'light',
      legacyLocale: 'fr',
      browserLocale: 'es',
      supportedLocales,
      defaultLocale: 'en',
    })).toEqual({
      colorMode: 'dark',
      locale: 'it',
      unitSystem: 'imperial',
      chartWindow: 30_000,
      samplingRate: 'fast',
      keepAwake: true,
      lockOrientation: false,
      demoMode: true,
      persistColorMode: false,
      persistLocale: false,
      persistUnitSystem: false,
      persistChartWindow: false,
      persistSamplingRate: false,
      persistKeepAwake: false,
      persistLockOrientation: false,
      persistDemoMode: false,
    })
  })

  it('migrates valid legacy values when preferences are missing', () => {
    expect(resolveSettings({
      legacyColorMode: 'light',
      legacyLocale: 'de',
      browserLocale: 'es',
      supportedLocales,
      defaultLocale: 'en',
    })).toEqual({
      colorMode: 'light',
      locale: 'de',
      unitSystem: 'metric',
      chartWindow: 120_000,
      samplingRate: 'balanced',
      keepAwake: false,
      lockOrientation: false,
      demoMode: false,
      persistColorMode: true,
      persistLocale: true,
      persistUnitSystem: true,
      persistChartWindow: true,
      persistSamplingRate: true,
      persistKeepAwake: true,
      persistLockOrientation: true,
      persistDemoMode: true,
    })
  })

  it('detects the browser locale when nothing is stored', () => {
    expect(resolveSettings({
      browserLocale: 'es',
      supportedLocales,
      defaultLocale: 'en',
    })).toEqual({
      colorMode: 'system',
      locale: 'es',
      unitSystem: 'metric',
      chartWindow: 120_000,
      samplingRate: 'balanced',
      keepAwake: false,
      lockOrientation: false,
      demoMode: false,
      persistColorMode: true,
      persistLocale: true,
      persistUnitSystem: true,
      persistChartWindow: true,
      persistSamplingRate: true,
      persistKeepAwake: true,
      persistLockOrientation: true,
      persistDemoMode: true,
    })
  })

  it('falls back to defaults for invalid values', () => {
    expect(resolveSettings({
      colorMode: 'sepia',
      locale: 'ja',
      unitSystem: 'gallons',
      chartWindow: '999',
      samplingRate: 'turbo',
      keepAwake: 'yes',
      lockOrientation: 'no',
      demoMode: 'maybe',
      legacyColorMode: 'neon',
      legacyLocale: 'ja',
      browserLocale: 'ja',
      supportedLocales,
      defaultLocale: 'en',
    })).toEqual({
      colorMode: 'system',
      locale: 'en',
      unitSystem: 'metric',
      chartWindow: 120_000,
      samplingRate: 'balanced',
      keepAwake: false,
      lockOrientation: false,
      demoMode: false,
      persistColorMode: true,
      persistLocale: true,
      persistUnitSystem: true,
      persistChartWindow: true,
      persistSamplingRate: true,
      persistKeepAwake: true,
      persistLockOrientation: true,
      persistDemoMode: true,
    })
  })
})

interface TestHarness {
  storage: SettingsStorage
  getStored: (key: string) => string | undefined
  setColorMode: ReturnType<typeof vi.fn>
  setLocale: ReturnType<typeof vi.fn>
  setUnitSystem: ReturnType<typeof vi.fn>
  setChartWindow: ReturnType<typeof vi.fn>
  setSamplingRate: ReturnType<typeof vi.fn>
  setKeepAwake: ReturnType<typeof vi.fn>
  setLockOrientation: ReturnType<typeof vi.fn>
  setDemoMode: ReturnType<typeof vi.fn>
  watchColorMode: ReturnType<typeof vi.fn>
  watchLocale: ReturnType<typeof vi.fn>
  watchUnitSystem: ReturnType<typeof vi.fn>
  watchChartWindow: ReturnType<typeof vi.fn>
  watchSamplingRate: ReturnType<typeof vi.fn>
  watchKeepAwake: ReturnType<typeof vi.fn>
  watchLockOrientation: ReturnType<typeof vi.fn>
  watchDemoMode: ReturnType<typeof vi.fn>
  colorModeChange: (value: string) => void
  localeChange: (value: string) => void
  unitSystemChange: (value: string) => void
  chartWindowChange: (value: string) => void
  samplingRateChange: (value: string) => void
  keepAwakeChange: (value: string) => void
  lockOrientationChange: (value: string) => void
  demoModeChange: (value: string) => void
  legacy: {
    colorMode: string | null
    locale: string | null
    clearColorMode: ReturnType<typeof vi.fn>
    clearLocale: ReturnType<typeof vi.fn>
  }
  controller: SettingsController
}

function createHarness(initial: Record<string, string | null> = {}, options: { browserLocale?: string, legacyColorMode?: string | null, legacyLocale?: string | null } = {}): TestHarness {
  const values = new Map<string, string>()
  for (const [key, value] of Object.entries(initial)) {
    if (value !== null)
      values.set(key, value)
  }

  const setColorMode = vi.fn()
  const setLocale = vi.fn<(locale: string) => Promise<void>>().mockResolvedValue(undefined)
  const setUnitSystem = vi.fn()
  const setChartWindow = vi.fn()
  const setSamplingRate = vi.fn()
  const setKeepAwake = vi.fn()
  const setLockOrientation = vi.fn()
  const setDemoMode = vi.fn()
  let colorModeCallback: ((value: string) => void) | undefined
  let localeCallback: ((value: string) => void) | undefined
  let unitSystemCallback: ((value: string) => void) | undefined
  let chartWindowCallback: ((value: string) => void) | undefined
  let samplingRateCallback: ((value: string) => void) | undefined
  let keepAwakeCallback: ((value: string) => void) | undefined
  let lockOrientationCallback: ((value: string) => void) | undefined
  let demoModeCallback: ((value: string) => void) | undefined
  const legacy = {
    colorMode: options.legacyColorMode ?? null,
    locale: options.legacyLocale ?? null,
    clearColorMode: vi.fn(),
    clearLocale: vi.fn(),
  }

  const controller: SettingsController = {
    setColorMode,
    setLocale,
    setUnitSystem,
    setChartWindow,
    setSamplingRate,
    setKeepAwake,
    setLockOrientation,
    setDemoMode,
    getBrowserLocale: () => options.browserLocale,
    getSupportedLocales: () => supportedLocales,
    getDefaultLocale: () => 'en',
    watchColorMode: vi.fn((callback: (value: string) => void) => {
      colorModeCallback = callback
    }),
    watchLocale: vi.fn((callback: (value: string) => void) => {
      localeCallback = callback
    }),
    watchUnitSystem: vi.fn((callback: (value: string) => void) => {
      unitSystemCallback = callback
    }),
    watchChartWindow: vi.fn((callback: (value: string) => void) => {
      chartWindowCallback = callback
    }),
    watchSamplingRate: vi.fn((callback: (value: string) => void) => {
      samplingRateCallback = callback
    }),
    watchKeepAwake: vi.fn((callback: (value: string) => void) => {
      keepAwakeCallback = callback
    }),
    watchLockOrientation: vi.fn((callback: (value: string) => void) => {
      lockOrientationCallback = callback
    }),
    watchDemoMode: vi.fn((callback: (value: string) => void) => {
      demoModeCallback = callback
    }),
  }

  return {
    storage: {
      get: vi.fn(async key => values.get(key) ?? null),
      set: vi.fn(async (key, value) => {
        values.set(key, value)
      }),
    },
    getStored: key => values.get(key),
    setColorMode,
    setLocale,
    setUnitSystem,
    setChartWindow,
    setSamplingRate,
    setKeepAwake,
    setLockOrientation,
    setDemoMode,
    watchColorMode: controller.watchColorMode as ReturnType<typeof vi.fn>,
    watchLocale: controller.watchLocale as ReturnType<typeof vi.fn>,
    watchUnitSystem: controller.watchUnitSystem as ReturnType<typeof vi.fn>,
    watchChartWindow: controller.watchChartWindow as ReturnType<typeof vi.fn>,
    watchSamplingRate: controller.watchSamplingRate as ReturnType<typeof vi.fn>,
    watchKeepAwake: controller.watchKeepAwake as ReturnType<typeof vi.fn>,
    watchLockOrientation: controller.watchLockOrientation as ReturnType<typeof vi.fn>,
    watchDemoMode: controller.watchDemoMode as ReturnType<typeof vi.fn>,
    colorModeChange: value => colorModeCallback?.(value),
    localeChange: value => localeCallback?.(value),
    unitSystemChange: value => unitSystemCallback?.(value),
    chartWindowChange: value => chartWindowCallback?.(value),
    samplingRateChange: value => samplingRateCallback?.(value),
    keepAwakeChange: value => keepAwakeCallback?.(value),
    lockOrientationChange: value => lockOrientationCallback?.(value),
    demoModeChange: value => demoModeCallback?.(value),
    legacy,
    controller,
  }
}

function createLegacySource(harness: TestHarness) {
  return {
    getColorMode: () => harness.legacy.colorMode,
    clearColorMode: harness.legacy.clearColorMode,
    getLocale: () => harness.legacy.locale,
    clearLocale: harness.legacy.clearLocale,
  }
}

describe('initializeSettings', () => {
  it('applies stored preferences without rewriting them', async () => {
    const harness = createHarness({
      [SETTINGS_KEYS.colorMode]: 'dark',
      [SETTINGS_KEYS.locale]: 'it',
      [SETTINGS_KEYS.unitSystem]: 'imperial',
      [SETTINGS_KEYS.chartWindow]: '30000',
      [SETTINGS_KEYS.samplingRate]: 'fast',
      [SETTINGS_KEYS.keepAwake]: 'true',
      [SETTINGS_KEYS.lockOrientation]: 'false',
      [SETTINGS_KEYS.demoMode]: 'true',
    })

    await initializeSettings(harness.storage, harness.controller, createLegacySource(harness))

    expect(harness.setColorMode).toHaveBeenCalledWith('dark')
    expect(harness.setLocale).toHaveBeenCalledWith('it')
    expect(harness.setUnitSystem).toHaveBeenCalledWith('imperial')
    expect(harness.setChartWindow).toHaveBeenCalledWith(30_000)
    expect(harness.setSamplingRate).toHaveBeenCalledWith('fast')
    expect(harness.setKeepAwake).toHaveBeenCalledWith(true)
    expect(harness.setLockOrientation).toHaveBeenCalledWith(false)
    expect(harness.setDemoMode).toHaveBeenCalledWith(true)
    expect(harness.storage.set).not.toHaveBeenCalled()
    expect(harness.legacy.clearColorMode).not.toHaveBeenCalled()
    expect(harness.legacy.clearLocale).not.toHaveBeenCalled()
  })

  it('migrates legacy settings, persists them, and clears the old sources', async () => {
    const harness = createHarness({}, {
      legacyColorMode: 'light',
      legacyLocale: 'de',
    })

    await initializeSettings(harness.storage, harness.controller, createLegacySource(harness))

    expect(harness.setColorMode).toHaveBeenCalledWith('light')
    expect(harness.setLocale).toHaveBeenCalledWith('de')
    expect(harness.setUnitSystem).toHaveBeenCalledWith('metric')
    expect(harness.setChartWindow).toHaveBeenCalledWith(120_000)
    expect(harness.setSamplingRate).toHaveBeenCalledWith('balanced')
    expect(harness.setKeepAwake).toHaveBeenCalledWith(false)
    expect(harness.setLockOrientation).toHaveBeenCalledWith(false)
    expect(harness.setDemoMode).toHaveBeenCalledWith(false)
    expect(harness.storage.set).toHaveBeenCalledWith(SETTINGS_KEYS.colorMode, 'light')
    expect(harness.storage.set).toHaveBeenCalledWith(SETTINGS_KEYS.locale, 'de')
    expect(harness.storage.set).toHaveBeenCalledWith(SETTINGS_KEYS.unitSystem, 'metric')
    expect(harness.storage.set).toHaveBeenCalledWith(SETTINGS_KEYS.chartWindow, '120000')
    expect(harness.storage.set).toHaveBeenCalledWith(SETTINGS_KEYS.samplingRate, 'balanced')
    expect(harness.storage.set).toHaveBeenCalledWith(SETTINGS_KEYS.keepAwake, 'false')
    expect(harness.storage.set).toHaveBeenCalledWith(SETTINGS_KEYS.lockOrientation, 'false')
    expect(harness.storage.set).toHaveBeenCalledWith(SETTINGS_KEYS.demoMode, 'false')
    expect(harness.legacy.clearColorMode).toHaveBeenCalled()
    expect(harness.legacy.clearLocale).toHaveBeenCalled()
  })

  it('persists detected defaults on first launch', async () => {
    const harness = createHarness({}, { browserLocale: 'es' })

    await initializeSettings(harness.storage, harness.controller, createLegacySource(harness))

    expect(harness.setColorMode).toHaveBeenCalledWith('system')
    expect(harness.setLocale).toHaveBeenCalledWith('es')
    expect(harness.storage.set).toHaveBeenCalledWith(SETTINGS_KEYS.colorMode, 'system')
    expect(harness.storage.set).toHaveBeenCalledWith(SETTINGS_KEYS.locale, 'es')
    expect(harness.storage.set).toHaveBeenCalledWith(SETTINGS_KEYS.unitSystem, 'metric')
    expect(harness.storage.set).toHaveBeenCalledWith(SETTINGS_KEYS.chartWindow, '120000')
    expect(harness.storage.set).toHaveBeenCalledWith(SETTINGS_KEYS.samplingRate, 'balanced')
    expect(harness.storage.set).toHaveBeenCalledWith(SETTINGS_KEYS.keepAwake, 'false')
    expect(harness.storage.set).toHaveBeenCalledWith(SETTINGS_KEYS.lockOrientation, 'false')
    expect(harness.storage.set).toHaveBeenCalledWith(SETTINGS_KEYS.demoMode, 'false')
  })

  it('persists changes to all preferences', async () => {
    const harness = createHarness({
      [SETTINGS_KEYS.colorMode]: 'system',
      [SETTINGS_KEYS.locale]: 'en',
      [SETTINGS_KEYS.unitSystem]: 'metric',
      [SETTINGS_KEYS.chartWindow]: '120000',
      [SETTINGS_KEYS.samplingRate]: 'balanced',
      [SETTINGS_KEYS.keepAwake]: 'false',
      [SETTINGS_KEYS.lockOrientation]: 'false',
      [SETTINGS_KEYS.demoMode]: 'false',
    })

    await initializeSettings(harness.storage, harness.controller, createLegacySource(harness))

    harness.colorModeChange('dark' as ColorModePreference)
    harness.localeChange('fr')
    harness.unitSystemChange('imperial')
    harness.chartWindowChange('300000')
    harness.samplingRateChange('saver')
    harness.keepAwakeChange('true')
    harness.lockOrientationChange('true')
    harness.demoModeChange('true')
    await Promise.resolve()

    expect(harness.storage.set).toHaveBeenCalledWith(SETTINGS_KEYS.colorMode, 'dark')
    expect(harness.storage.set).toHaveBeenCalledWith(SETTINGS_KEYS.locale, 'fr')
    expect(harness.storage.set).toHaveBeenCalledWith(SETTINGS_KEYS.unitSystem, 'imperial')
    expect(harness.storage.set).toHaveBeenCalledWith(SETTINGS_KEYS.chartWindow, '300000')
    expect(harness.storage.set).toHaveBeenCalledWith(SETTINGS_KEYS.samplingRate, 'saver')
    expect(harness.storage.set).toHaveBeenCalledWith(SETTINGS_KEYS.keepAwake, 'true')
    expect(harness.storage.set).toHaveBeenCalledWith(SETTINGS_KEYS.lockOrientation, 'true')
    expect(harness.storage.set).toHaveBeenCalledWith(SETTINGS_KEYS.demoMode, 'true')
  })

  it('ignores invalid preference changes and keeps working when storage fails', async () => {
    const harness = createHarness({
      [SETTINGS_KEYS.colorMode]: 'dark',
      [SETTINGS_KEYS.locale]: 'it',
      [SETTINGS_KEYS.unitSystem]: 'imperial',
      [SETTINGS_KEYS.chartWindow]: '300000',
      [SETTINGS_KEYS.samplingRate]: 'fast',
      [SETTINGS_KEYS.keepAwake]: 'true',
      [SETTINGS_KEYS.lockOrientation]: 'false',
      [SETTINGS_KEYS.demoMode]: 'false',
    })
    const get = vi.fn().mockRejectedValue(new Error('read failed'))
    const set = vi.fn().mockRejectedValue(new Error('write failed'))
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})

    await initializeSettings({ get, set }, harness.controller, createLegacySource(harness))

    harness.colorModeChange('sepia')
    harness.colorModeChange('light')
    harness.localeChange('en')
    harness.unitSystemChange('gallons')
    harness.unitSystemChange('imperial')
    harness.chartWindowChange('999')
    harness.chartWindowChange('300000')
    harness.samplingRateChange('turbo')
    harness.samplingRateChange('saver')
    harness.keepAwakeChange('yes')
    harness.keepAwakeChange('true')
    harness.lockOrientationChange('no')
    harness.lockOrientationChange('false')
    harness.demoModeChange('maybe')
    harness.demoModeChange('true')
    await Promise.resolve()

    expect(harness.setColorMode).toHaveBeenCalledWith('system')
    expect(harness.setLocale).toHaveBeenCalledWith('en')
    expect(harness.setUnitSystem).toHaveBeenCalledWith('metric')
    expect(harness.setChartWindow).toHaveBeenCalledWith(120_000)
    expect(harness.setSamplingRate).toHaveBeenCalledWith('balanced')
    expect(harness.setKeepAwake).toHaveBeenCalledWith(false)
    expect(harness.setLockOrientation).toHaveBeenCalledWith(false)
    expect(harness.setDemoMode).toHaveBeenCalledWith(false)
    expect(set).toHaveBeenCalledTimes(16)
    expect(set).not.toHaveBeenCalledWith(SETTINGS_KEYS.colorMode, 'sepia')
    expect(set).not.toHaveBeenCalledWith(SETTINGS_KEYS.unitSystem, 'gallons')
    expect(set).not.toHaveBeenCalledWith(SETTINGS_KEYS.chartWindow, '999')
    expect(set).not.toHaveBeenCalledWith(SETTINGS_KEYS.samplingRate, 'turbo')
    expect(set).not.toHaveBeenCalledWith(SETTINGS_KEYS.keepAwake, 'yes')
    expect(set).not.toHaveBeenCalledWith(SETTINGS_KEYS.lockOrientation, 'no')
    expect(set).not.toHaveBeenCalledWith(SETTINGS_KEYS.demoMode, 'maybe')
    expect(set).toHaveBeenCalledWith(SETTINGS_KEYS.unitSystem, 'imperial')
    expect(set).toHaveBeenCalledWith(SETTINGS_KEYS.chartWindow, '300000')
    expect(set).toHaveBeenCalledWith(SETTINGS_KEYS.samplingRate, 'saver')
    expect(set).toHaveBeenCalledWith(SETTINGS_KEYS.keepAwake, 'true')
    expect(set).toHaveBeenCalledWith(SETTINGS_KEYS.lockOrientation, 'false')
    expect(set).toHaveBeenCalledWith(SETTINGS_KEYS.demoMode, 'true')
    expect(warn).toHaveBeenCalled()
    warn.mockRestore()
  })
})
