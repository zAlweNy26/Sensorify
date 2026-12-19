import type { WatchSource } from 'vue'
import { watch } from 'vue'

export const COLOR_MODES = ['system', 'light', 'dark'] as const

export const PREFERENCES = {
  unitSystem: {
    values: ['metric', 'imperial'],
    default: 'metric',
  },
  chartWindow: {
    values: [30_000, 120_000, 300_000],
    default: 120_000,
  },
  samplingRate: {
    values: ['fast', 'balanced', 'saver'],
    default: 'balanced',
  },
  keepAwake: {
    values: [true, false],
    default: false,
  },
  lockOrientation: {
    values: [true, false],
    default: false,
  },
  chartStats: {
    values: [true, false],
    default: true,
  },
} as const

export type PreferenceName = keyof typeof PREFERENCES
export type PreferenceValue<Name extends PreferenceName> = (typeof PREFERENCES)[Name]['values'][number]
export type UnitSystem = PreferenceValue<'unitSystem'>
export type SamplingRate = PreferenceValue<'samplingRate'>

export const SAMPLING_RATE_INTERVALS: Record<SamplingRate, number> = {
  fast: 50,
  balanced: 100,
  saver: 1000,
}

/** The sound meter's own map: each reading is the peak since the last one, so 250 ms stays the default. */
export const SOUND_INTERVALS: Record<SamplingRate, number> = {
  fast: 100,
  balanced: 250,
  saver: 1000,
}

export interface SettingsStorage {
  get: (key: string) => Promise<string | null>
  set: (key: string, value: string) => Promise<void>
}

export interface SettingBinding<T> {
  name: string
  /** Every accepted value: anything else is ignored, both when read and when saved. */
  values: readonly T[]
  default: T
  source: WatchSource<T>
  apply: (value: T) => void | Promise<void>
}

async function read(storage: SettingsStorage, key: string): Promise<string | null> {
  try {
    return await storage.get(key)
  }
  catch (error) {
    console.warn(`[settings] Failed to read "${key}"`, error)
    return null
  }
}

async function write(storage: SettingsStorage, key: string, value: string): Promise<void> {
  try {
    await storage.set(key, value)
  }
  catch (error) {
    console.warn(`[settings] Failed to save "${key}"`, error)
  }
}

/** Restores a setting from storage, then saves every later change. */
export async function bindSetting<T extends string | number | boolean>(
  storage: SettingsStorage,
  setting: SettingBinding<T>,
): Promise<void> {
  const key = `settings.${setting.name}`
  const stored = await read(storage, key)
  const saved = setting.values.find(value => String(value) === stored)

  await setting.apply(saved ?? setting.default)
  if (saved === undefined)
    await write(storage, key, String(setting.default))

  watch(setting.source, (value) => {
    if (setting.values.includes(value))
      void write(storage, key, String(value))
  })
}
