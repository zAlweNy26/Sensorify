import { Capacitor } from '@capacitor/core'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import { flushPromises } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { defineComponent, h } from 'vue'
import { useNuxtApp } from '#imports'

const admobMock = vi.hoisted(() => ({
  requestConsentInfo: vi.fn(async () => ({
    status: 'OBTAINED',
    isConsentFormAvailable: true,
    canRequestAds: true,
    privacyOptionsRequirementStatus: 'NOT_REQUIRED',
  })),
  initialize: vi.fn(async () => {}),
}))

vi.mock(import('@capacitor-community/admob'), async importOriginal => ({
  ...await importOriginal(),
  AdMob: admobMock as never,
}))

const Probe = defineComponent({
  setup() {
    return () => h('div')
  },
})

describe('ads plugin', () => {
  it('starts consent once the first page is ready', async () => {
    vi.spyOn(Capacitor, 'getPlatform').mockReturnValue('android')
    await mountSuspended(Probe)
    await useNuxtApp().hooks.callHook('page:finish')
    await flushPromises()

    expect(admobMock.requestConsentInfo).toHaveBeenCalledOnce()
    expect(admobMock.initialize).toHaveBeenCalledOnce()
  })
})
