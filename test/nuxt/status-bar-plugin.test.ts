import { mountSuspended } from '@nuxt/test-utils/runtime'
import { flushPromises } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick } from 'vue'
import { useColorMode } from '#imports'

const statusBarMock = vi.hoisted(() => {
  const calls: { method: string, options: unknown }[] = []
  return {
    calls,
    setOverlaysWebView: vi.fn(async (options: unknown) => {
      calls.push({ method: 'setOverlaysWebView', options })
    }),
    setStyle: vi.fn(async (options: unknown) => {
      calls.push({ method: 'setStyle', options })
    }),
  }
})

const preferencesMock = vi.hoisted(() => ({
  get: vi.fn(async () => ({ value: null })),
  set: vi.fn(async () => {}),
}))

vi.mock('@capacitor/status-bar', () => ({
  StatusBar: statusBarMock,
  Style: {
    Dark: 'DARK',
    Light: 'LIGHT',
    Default: 'DEFAULT',
  },
}))

vi.mock('@capacitor/preferences', () => ({ Preferences: preferencesMock }))

let setPreference: (value: 'dark' | 'light') => void = () => {}

const ThemeProbe = defineComponent({
  setup() {
    const colorMode = useColorMode()
    setPreference = (value) => {
      colorMode.preference = value
    }
    return () => h('div', colorMode.value)
  },
})

describe('status-bar plugin', () => {
  it('overlays the webview and follows live theme changes', async () => {
    await mountSuspended(ThemeProbe)
    await flushPromises()

    expect(statusBarMock.calls).toContainEqual({
      method: 'setOverlaysWebView',
      options: { overlay: true },
    })
    expect(statusBarMock.calls.some(call => call.method === 'setStyle')).toBe(true)

    statusBarMock.calls.length = 0
    setPreference('dark')
    await nextTick()
    await flushPromises()
    expect(statusBarMock.calls.at(-1)).toEqual({
      method: 'setStyle',
      options: { style: 'DARK' },
    })

    statusBarMock.calls.length = 0
    setPreference('light')
    await nextTick()
    await flushPromises()
    expect(statusBarMock.calls.at(-1)).toEqual({
      method: 'setStyle',
      options: { style: 'LIGHT' },
    })
  })
})
