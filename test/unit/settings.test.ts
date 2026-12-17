import type { SettingsStorage } from '../../app/utils/settings'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { nextTick, ref } from 'vue'
import { bindSetting, PREFERENCES } from '../../app/utils/settings'

function createStorage(stored: Record<string, string> = {}) {
  return {
    get: vi.fn<SettingsStorage['get']>(async key => stored[key] ?? null),
    set: vi.fn<SettingsStorage['set']>(async () => {}),
  }
}

async function bind<T extends string | number | boolean>(
  storage: SettingsStorage,
  values: readonly T[],
  defaultValue: T,
) {
  const setting = ref(defaultValue) as { value: T }
  await bindSetting<T>(storage, {
    name: 'example',
    values,
    default: defaultValue,
    source: () => setting.value,
    apply: (value) => {
      setting.value = value
    },
  })
  return setting
}

describe('bindSetting', () => {
  beforeEach(() => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it.each(Object.entries(PREFERENCES))('restores every accepted value of %s', async (_, preference) => {
    for (const value of preference.values) {
      const storage = createStorage({
        'settings.example': String(value),
      })
      const setting = await bind<string | number | boolean>(storage, preference.values, preference.default)

      expect(setting.value).toBe(value)
      expect(storage.set).not.toHaveBeenCalled()
    }
  })

  it.each([
    ['missing', undefined],
    ['unknown', 'kelvin'],
    ['empty', ''],
  ])('applies and saves the default when the stored value is %s', async (_, stored) => {
    const storage = createStorage(stored === undefined
      ? {}
      : { 'settings.example': stored })
    const setting = await bind(storage, ['metric', 'imperial'], 'metric')

    expect(setting.value).toBe('metric')
    expect(storage.set).toHaveBeenCalledExactlyOnceWith('settings.example', 'metric')
  })

  it('saves later changes and ignores values that are not accepted', async () => {
    const storage = createStorage({ 'settings.example': '30000' })
    const setting = await bind<number>(storage, [30_000, 120_000], 120_000)

    setting.value = 120_000
    await nextTick()
    setting.value = 5
    await nextTick()

    expect(storage.set).toHaveBeenCalledExactlyOnceWith('settings.example', '120000')
  })

  it('warns and uses the default when storage fails', async () => {
    const storage: SettingsStorage = {
      get: async () => {
        throw new Error('read failed')
      },
      set: async () => {
        throw new Error('write failed')
      },
    }
    const setting = await bind(storage, [true, false], false)

    expect(setting.value).toBe(false)
    expect(console.warn).toHaveBeenCalledTimes(2)
  })
})
