import { mountSuspended } from '@nuxt/test-utils/runtime'
import { flushPromises } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick } from 'vue'
import { useColorMode, useI18n, usePreferences } from '#imports'
import Settings from '~/pages/settings.vue'

const preferencesMock = vi.hoisted(() => ({
  get: vi.fn(async ({ key }: { key: string }) => {
    if (key === 'settings.colorMode')
      return { value: 'dark' }
    if (key === 'settings.locale')
      return { value: 'it' }
    if (key === 'settings.unitSystem')
      return { value: 'imperial' }
    if (key === 'settings.chartWindow')
      return { value: '30000' }
    if (key === 'settings.samplingRate')
      return { value: 'fast' }
    if (key === 'settings.keepAwake')
      return { value: 'true' }
    if (key === 'settings.lockOrientation')
      return { value: 'false' }
    if (key === 'settings.chartStats')
      return { value: 'false' }
    return { value: null }
  }),
  set: vi.fn(async () => {}),
}))

const keepAwakeMock = vi.hoisted(() => ({
  keepAwake: vi.fn(async () => {}),
  allowSleep: vi.fn(async () => {}),
  isSupported: vi.fn(async () => ({ isSupported: true })),
  isKeptAwake: vi.fn(async () => ({ isKeptAwake: false })),
}))

const screenOrientationMock = vi.hoisted(() => ({
  orientation: vi.fn(async () => ({ type: 'portrait-primary' })),
  lock: vi.fn(async () => {}),
  unlock: vi.fn(async () => {}),
  addListener: vi.fn(),
  removeAllListeners: vi.fn(),
}))

vi.mock('@capacitor/preferences', () => ({ Preferences: preferencesMock }))
vi.mock('@capacitor-community/keep-awake', () => ({ KeepAwake: keepAwakeMock }))
vi.mock('@capacitor/screen-orientation', () => ({ ScreenOrientation: screenOrientationMock }))

let pendingLocaleSwitch: Promise<void> | undefined

const SettingsProbe = defineComponent({
  setup() {
    const colorMode = useColorMode()
    const { locale, setLocale } = useI18n()
    const {
      unitSystem,
      chartWindow,
      samplingRate,
      keepAwake,
      lockOrientation,
      chartStats,
    } = usePreferences()
    return () => h('div', [
      h('span', `${colorMode.preference}|${locale.value}|${unitSystem.value}|${chartWindow.value}|${samplingRate.value}|${keepAwake.value}|${lockOrientation.value}|${chartStats.value}`),
      h('button', {
        id: 'theme',
        onClick: () => {
          colorMode.preference = 'light'
        },
      }, 'theme'),
      h('button', {
        id: 'locale',
        onClick: () => {
          pendingLocaleSwitch = setLocale('fr')
        },
      }, 'locale'),
      h('button', {
        id: 'units',
        onClick: () => {
          unitSystem.value = 'metric'
        },
      }, 'units'),
      h('button', {
        id: 'window',
        onClick: () => {
          chartWindow.value = 300_000
        },
      }, 'window'),
      h('button', {
        id: 'sampling',
        onClick: () => {
          samplingRate.value = 'saver'
        },
      }, 'sampling'),
      h('button', {
        id: 'keep-awake',
        onClick: () => {
          keepAwake.value = false
        },
      }, 'keep-awake'),
      h('button', {
        id: 'orientation',
        onClick: () => {
          lockOrientation.value = true
        },
      }, 'orientation'),
      h('button', {
        id: 'chart-stats',
        onClick: () => {
          chartStats.value = true
        },
      }, 'chart-stats'),
    ])
  },
})

describe('settings plugin', () => {
  it('hydrates settings from capacitor preferences', async () => {
    const probe = await mountSuspended(SettingsProbe)

    expect(probe.text()).toContain('dark|it|imperial|30000|fast|true|false|false')

    const settings = await mountSuspended(Settings, { route: '/settings' })
    expect(settings.text()).toContain('Aspetto')
    expect(settings.text()).toContain('Mostra min, media e max sui grafici')
  })

  it('persists preference changes to capacitor preferences', async () => {
    const probe = await mountSuspended(SettingsProbe)
    preferencesMock.set.mockClear()

    await probe.find('#theme').trigger('click')
    await nextTick()
    expect(preferencesMock.set).toHaveBeenCalledWith({
      key: 'settings.colorMode',
      value: 'light',
    })

    await probe.find('#locale').trigger('click')
    await pendingLocaleSwitch
    await flushPromises()
    await nextTick()
    expect(probe.text()).toContain('light|fr')
    expect(preferencesMock.set).toHaveBeenCalledWith({
      key: 'settings.locale',
      value: 'fr',
    })

    await probe.find('#units').trigger('click')
    await probe.find('#window').trigger('click')
    await probe.find('#sampling').trigger('click')
    await probe.find('#keep-awake').trigger('click')
    await probe.find('#orientation').trigger('click')
    await probe.find('#chart-stats').trigger('click')
    await flushPromises()
    await nextTick()
    expect(preferencesMock.set).toHaveBeenCalledWith({
      key: 'settings.unitSystem',
      value: 'metric',
    })
    expect(preferencesMock.set).toHaveBeenCalledWith({
      key: 'settings.chartWindow',
      value: '300000',
    })
    expect(preferencesMock.set).toHaveBeenCalledWith({
      key: 'settings.samplingRate',
      value: 'saver',
    })
    expect(preferencesMock.set).toHaveBeenCalledWith({
      key: 'settings.keepAwake',
      value: 'false',
    })
    expect(preferencesMock.set).toHaveBeenCalledWith({
      key: 'settings.lockOrientation',
      value: 'true',
    })
    expect(preferencesMock.set).toHaveBeenCalledWith({
      key: 'settings.chartStats',
      value: 'true',
    })
    expect(keepAwakeMock.allowSleep).toHaveBeenCalled()
    expect(screenOrientationMock.orientation).toHaveBeenCalled()
    expect(screenOrientationMock.lock).toHaveBeenCalledWith({
      orientation: 'portrait-primary',
    })
  })
})
