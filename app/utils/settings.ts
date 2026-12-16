export const SETTINGS_KEYS = {
  colorMode: 'settings.colorMode',
  locale: 'settings.locale',
  unitSystem: 'settings.unitSystem',
  chartWindow: 'settings.chartWindow',
  samplingRate: 'settings.samplingRate',
  keepAwake: 'settings.keepAwake',
  lockOrientation: 'settings.lockOrientation',
  demoMode: 'settings.demoMode',
} as const

export const LEGACY_SETTINGS_KEYS = {
  colorMode: 'nuxt-color-mode',
  localeCookie: 'i18n_redirected',
} as const

export type ColorModePreference = 'system' | 'light' | 'dark'
export type UnitSystem = 'metric' | 'imperial'
export type ChartWindow = 30_000 | 120_000 | 300_000
export type SamplingRate = 'fast' | 'balanced' | 'saver'

export const DEFAULT_UNIT_SYSTEM: UnitSystem = 'metric'
export const DEFAULT_CHART_WINDOW: ChartWindow = 120_000
export const DEFAULT_SAMPLING_RATE: SamplingRate = 'balanced'
export const DEFAULT_KEEP_AWAKE = false
export const DEFAULT_LOCK_ORIENTATION = false
export const DEFAULT_DEMO_MODE = false

export const CHART_WINDOW_OPTIONS: readonly ChartWindow[] = [
  30_000,
  120_000,
  300_000,
]

export const SAMPLING_RATE_INTERVALS: Record<SamplingRate, number> = {
  fast: 50,
  balanced: 100,
  saver: 1000,
}

export interface SettingsSources {
  colorMode?: string | null
  locale?: string | null
  unitSystem?: string | null
  chartWindow?: string | null
  samplingRate?: string | null
  keepAwake?: string | null
  lockOrientation?: string | null
  demoMode?: string | null
  legacyColorMode?: string | null
  legacyLocale?: string | null
  browserLocale?: string | null
  supportedLocales: readonly string[]
  defaultLocale: string
}

export interface ResolvedSettings {
  colorMode: ColorModePreference
  locale: string
  unitSystem: UnitSystem
  chartWindow: ChartWindow
  samplingRate: SamplingRate
  keepAwake: boolean
  lockOrientation: boolean
  demoMode: boolean
  persistColorMode: boolean
  persistLocale: boolean
  persistUnitSystem: boolean
  persistChartWindow: boolean
  persistSamplingRate: boolean
  persistKeepAwake: boolean
  persistLockOrientation: boolean
  persistDemoMode: boolean
}

export interface SettingsStorage {
  get: (key: string) => Promise<string | null>
  set: (key: string, value: string) => Promise<void>
}

export interface LegacySettingsSource {
  getColorMode: () => string | null
  clearColorMode: () => void
  getLocale: () => string | null
  clearLocale: () => void
}

export interface SettingsController {
  setColorMode: (value: ColorModePreference) => void
  setLocale: (locale: string) => Promise<void>
  setUnitSystem: (value: UnitSystem) => void
  setChartWindow: (value: ChartWindow) => void
  setSamplingRate: (value: SamplingRate) => void
  setKeepAwake: (value: boolean) => void
  setLockOrientation: (value: boolean) => void
  setDemoMode: (value: boolean) => void
  getBrowserLocale: () => string | undefined
  getSupportedLocales: () => readonly string[]
  getDefaultLocale: () => string
  watchColorMode: (callback: (value: string) => void) => void
  watchLocale: (callback: (value: string) => void) => void
  watchUnitSystem: (callback: (value: string) => void) => void
  watchChartWindow: (callback: (value: string) => void) => void
  watchSamplingRate: (callback: (value: string) => void) => void
  watchKeepAwake: (callback: (value: string) => void) => void
  watchLockOrientation: (callback: (value: string) => void) => void
  watchDemoMode: (callback: (value: string) => void) => void
}

export function parseColorMode(value: string | null | undefined): ColorModePreference | undefined {
  if (value === 'system' || value === 'light' || value === 'dark')
    return value
}

export function parseUnitSystem(value: string | null | undefined): UnitSystem | undefined {
  if (value === 'metric' || value === 'imperial')
    return value
}

export function parseChartWindow(value: string | null | undefined): ChartWindow | undefined {
  if (value === '30000')
    return 30_000
  if (value === '120000')
    return 120_000
  if (value === '300000')
    return 300_000
}

export function parseSamplingRate(value: string | null | undefined): SamplingRate | undefined {
  if (value === 'fast' || value === 'balanced' || value === 'saver')
    return value
}

export function parseBoolean(value: string | null | undefined): boolean | undefined {
  if (value === 'true')
    return true
  if (value === 'false')
    return false
}

function parseLocale(value: string | null | undefined, supportedLocales: readonly string[]): string | undefined {
  if (value && supportedLocales.includes(value))
    return value
}

export function resolveSettings(sources: SettingsSources): ResolvedSettings {
  const savedColorMode = parseColorMode(sources.colorMode)
  const savedLocale = parseLocale(sources.locale, sources.supportedLocales)
  const savedUnitSystem = parseUnitSystem(sources.unitSystem)
  const savedChartWindow = parseChartWindow(sources.chartWindow)
  const savedSamplingRate = parseSamplingRate(sources.samplingRate)
  const savedKeepAwake = parseBoolean(sources.keepAwake)
  const savedLockOrientation = parseBoolean(sources.lockOrientation)
  const savedDemoMode = parseBoolean(sources.demoMode)
  const legacyColorMode = parseColorMode(sources.legacyColorMode)
  const legacyLocale = parseLocale(sources.legacyLocale, sources.supportedLocales)
  const browserLocale = parseLocale(sources.browserLocale, sources.supportedLocales)

  return {
    colorMode: savedColorMode ?? legacyColorMode ?? 'system',
    locale: savedLocale ?? legacyLocale ?? browserLocale ?? sources.defaultLocale,
    unitSystem: savedUnitSystem ?? DEFAULT_UNIT_SYSTEM,
    chartWindow: savedChartWindow ?? DEFAULT_CHART_WINDOW,
    samplingRate: savedSamplingRate ?? DEFAULT_SAMPLING_RATE,
    keepAwake: savedKeepAwake ?? DEFAULT_KEEP_AWAKE,
    lockOrientation: savedLockOrientation ?? DEFAULT_LOCK_ORIENTATION,
    demoMode: savedDemoMode ?? DEFAULT_DEMO_MODE,
    persistColorMode: !savedColorMode,
    persistLocale: !savedLocale,
    persistUnitSystem: !savedUnitSystem,
    persistChartWindow: !savedChartWindow,
    persistSamplingRate: !savedSamplingRate,
    persistKeepAwake: savedKeepAwake === undefined,
    persistLockOrientation: savedLockOrientation === undefined,
    persistDemoMode: savedDemoMode === undefined,
  }
}

async function readPreference(storage: SettingsStorage, key: string) {
  try {
    return await storage.get(key)
  }
  catch (error) {
    console.warn(`[settings] Failed to read "${key}"`, error)
    return null
  }
}

async function writePreference(storage: SettingsStorage, key: string, value: string) {
  try {
    await storage.set(key, value)
  }
  catch (error) {
    console.warn(`[settings] Failed to save "${key}"`, error)
  }
}

export async function initializeSettings(
  storage: SettingsStorage,
  controller: SettingsController,
  legacy: LegacySettingsSource,
) {
  const [colorMode, locale, unitSystem, chartWindow, samplingRate, keepAwake, lockOrientation, demoMode] = await Promise.all([
    readPreference(storage, SETTINGS_KEYS.colorMode),
    readPreference(storage, SETTINGS_KEYS.locale),
    readPreference(storage, SETTINGS_KEYS.unitSystem),
    readPreference(storage, SETTINGS_KEYS.chartWindow),
    readPreference(storage, SETTINGS_KEYS.samplingRate),
    readPreference(storage, SETTINGS_KEYS.keepAwake),
    readPreference(storage, SETTINGS_KEYS.lockOrientation),
    readPreference(storage, SETTINGS_KEYS.demoMode),
  ])
  const legacyColorMode = legacy.getColorMode()
  const legacyLocale = legacy.getLocale()

  const resolved = resolveSettings({
    colorMode,
    locale,
    unitSystem,
    chartWindow,
    samplingRate,
    keepAwake,
    lockOrientation,
    demoMode,
    legacyColorMode,
    legacyLocale,
    browserLocale: controller.getBrowserLocale(),
    supportedLocales: controller.getSupportedLocales(),
    defaultLocale: controller.getDefaultLocale(),
  })

  controller.setColorMode(resolved.colorMode)
  controller.setUnitSystem(resolved.unitSystem)
  controller.setChartWindow(resolved.chartWindow)
  controller.setSamplingRate(resolved.samplingRate)
  controller.setKeepAwake(resolved.keepAwake)
  controller.setLockOrientation(resolved.lockOrientation)
  controller.setDemoMode(resolved.demoMode)
  await controller.setLocale(resolved.locale)

  const writes: Promise<void>[] = []
  if (resolved.persistColorMode)
    writes.push(writePreference(storage, SETTINGS_KEYS.colorMode, resolved.colorMode))
  if (resolved.persistLocale)
    writes.push(writePreference(storage, SETTINGS_KEYS.locale, resolved.locale))
  if (resolved.persistUnitSystem)
    writes.push(writePreference(storage, SETTINGS_KEYS.unitSystem, resolved.unitSystem))
  if (resolved.persistChartWindow)
    writes.push(writePreference(storage, SETTINGS_KEYS.chartWindow, String(resolved.chartWindow)))
  if (resolved.persistSamplingRate)
    writes.push(writePreference(storage, SETTINGS_KEYS.samplingRate, resolved.samplingRate))
  if (resolved.persistKeepAwake)
    writes.push(writePreference(storage, SETTINGS_KEYS.keepAwake, String(resolved.keepAwake)))
  if (resolved.persistLockOrientation)
    writes.push(writePreference(storage, SETTINGS_KEYS.lockOrientation, String(resolved.lockOrientation)))
  if (resolved.persistDemoMode)
    writes.push(writePreference(storage, SETTINGS_KEYS.demoMode, String(resolved.demoMode)))
  await Promise.all(writes)

  if (legacyColorMode !== null)
    legacy.clearColorMode()
  if (legacyLocale !== null)
    legacy.clearLocale()

  controller.watchColorMode((value) => {
    if (parseColorMode(value))
      void writePreference(storage, SETTINGS_KEYS.colorMode, value)
  })
  controller.watchLocale((value) => {
    void writePreference(storage, SETTINGS_KEYS.locale, value)
  })
  controller.watchUnitSystem((value) => {
    const parsed = parseUnitSystem(value)
    if (parsed)
      void writePreference(storage, SETTINGS_KEYS.unitSystem, parsed)
  })
  controller.watchChartWindow((value) => {
    const parsed = parseChartWindow(value)
    if (parsed)
      void writePreference(storage, SETTINGS_KEYS.chartWindow, String(parsed))
  })
  controller.watchSamplingRate((value) => {
    const parsed = parseSamplingRate(value)
    if (parsed)
      void writePreference(storage, SETTINGS_KEYS.samplingRate, parsed)
  })
  controller.watchKeepAwake((value) => {
    const parsed = parseBoolean(value)
    if (parsed !== undefined)
      void writePreference(storage, SETTINGS_KEYS.keepAwake, String(parsed))
  })
  controller.watchLockOrientation((value) => {
    const parsed = parseBoolean(value)
    if (parsed !== undefined)
      void writePreference(storage, SETTINGS_KEYS.lockOrientation, String(parsed))
  })
  controller.watchDemoMode((value) => {
    const parsed = parseBoolean(value)
    if (parsed !== undefined)
      void writePreference(storage, SETTINGS_KEYS.demoMode, String(parsed))
  })
}
