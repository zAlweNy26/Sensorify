import { mountSuspended } from '@nuxt/test-utils/runtime'
import { flushPromises } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import App from '~/app.vue'

describe('app layout', () => {
  it('moves the app below the banner and the status bar', async () => {
    const wrapper = await mountSuspended(App)
    const root = () => wrapper.find('div.h-dvh')
    expect(root().attributes('style')).toContain('--banner-offset: 0px')

    useAds().bannerHeight.value = 50
    await flushPromises()
    expect(root().attributes('style')).toContain('--banner-offset: 58px')
    wrapper.unmount()
  })
})
