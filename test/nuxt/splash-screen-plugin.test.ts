import { mountSuspended } from '@nuxt/test-utils/runtime'
import { flushPromises } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { defineComponent, h } from 'vue'
import { useNuxtApp } from '#imports'

const splashScreenMock = vi.hoisted(() => ({
  hide: vi.fn(async () => {}),
}))

const preferencesMock = vi.hoisted(() => ({
  get: vi.fn(async () => ({ value: null })),
  set: vi.fn(async () => {}),
}))

vi.mock('@capacitor/splash-screen', () => ({ SplashScreen: splashScreenMock }))
vi.mock('@capacitor/preferences', () => ({ Preferences: preferencesMock }))

const Probe = defineComponent({
  setup() {
    return () => h('div')
  },
})

describe('splash-screen plugin', () => {
  it('hides the splash screen once the first page is ready', async () => {
    await mountSuspended(Probe)
    await useNuxtApp().hooks.callHook('page:finish')
    await flushPromises()

    expect(splashScreenMock.hide).toHaveBeenCalledWith({ fadeOutDuration: 300 })
  })
})
