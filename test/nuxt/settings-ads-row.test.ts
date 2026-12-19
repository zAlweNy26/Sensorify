import { mountSuspended } from '@nuxt/test-utils/runtime'
import { afterEach, describe, expect, it, vi } from 'vitest'
import SettingsPage from '~/pages/settings.vue'

const admobMock = vi.hoisted(() => ({
  showPrivacyOptionsForm: vi.fn(async () => {}),
}))

vi.mock(import('@capacitor-community/admob'), async importOriginal => ({
  ...await importOriginal(),
  AdMob: admobMock as never,
}))

afterEach(() => {
  useState('ads:privacy-options').value = false
})

describe('settings privacy options row', () => {
  it('is hidden unless Google requires it', async () => {
    const wrapper = await mountSuspended(SettingsPage)

    expect(wrapper.text()).not.toContain('Privacy options for ads')
  })

  it('reopens the consent form', async () => {
    useState('ads:privacy-options').value = true
    const wrapper = await mountSuspended(SettingsPage)
    const row = wrapper.findAll('button').find(button => button.text().includes('Privacy options for ads'))

    expect(row).toBeDefined()
    await row!.trigger('click')
    expect(admobMock.showPrivacyOptionsForm).toHaveBeenCalledOnce()
  })
})
