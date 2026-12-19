import { Capacitor } from '@capacitor/core'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import { flushPromises } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h } from 'vue'
import { useRuntimeConfig } from '#imports'

type SizeListener = (size: { width: number, height: number }) => void

const admob = vi.hoisted(() => {
  const listener = {
    remove: vi.fn(async () => {}),
  }
  return {
    listener,
    sizeListener: undefined as ((size: { width: number, height: number }) => void) | undefined,
    mock: {
      requestConsentInfo: vi.fn(),
      showConsentForm: vi.fn(),
      showPrivacyOptionsForm: vi.fn(async () => {}),
      initialize: vi.fn(async () => {}),
      showBanner: vi.fn(async () => {}),
      removeBanner: vi.fn(async () => {}),
      addListener: vi.fn(),
    },
  }
})

vi.mock(import('@capacitor-community/admob'), async importOriginal => ({
  ...await importOriginal(),
  AdMob: admob.mock as never,
}))

function consent(overrides: Record<string, unknown> = {}) {
  return {
    status: 'OBTAINED',
    isConsentFormAvailable: true,
    canRequestAds: true,
    privacyOptionsRequirementStatus: 'NOT_REQUIRED',
    ...overrides,
  }
}

const platformSpy = vi.spyOn(Capacitor, 'getPlatform')

const AdsProbe = defineComponent({
  setup() {
    return {
      ads: useAds(),
    }
  },
  render: () => h('div'),
})

const BannerProbe = defineComponent({
  setup() {
    useAdBanner()
    const { bannerOffset } = useAds()
    return () => h('div', { 'data-offset': bannerOffset.value })
  },
})

async function startAds() {
  const wrapper = await mountSuspended(AdsProbe)
  await wrapper.vm.ads.start()
  return wrapper
}

beforeEach(() => {
  platformSpy.mockReturnValue('android')
  admob.mock.requestConsentInfo.mockResolvedValue(consent())
  admob.mock.showConsentForm.mockResolvedValue(consent())
  admob.mock.addListener.mockImplementation(async (_event: string, listener: SizeListener) => {
    admob.sizeListener = listener
    return admob.listener
  })
})

afterEach(() => {
  vi.clearAllMocks()
  admob.sizeListener = undefined
  useState('ads:can-show').value = false
  useState('ads:privacy-options').value = false
  useState('ads:banner-height').value = 0
  const config = useRuntimeConfig().public
  config.adsTesting = true
  config.admobBannerId = ''
})

describe('useAds consent and setup', () => {
  it('does nothing outside Android', async () => {
    platformSpy.mockReturnValue('ios')
    const wrapper = await startAds()

    expect(admob.mock.requestConsentInfo).not.toHaveBeenCalled()
    expect(wrapper.vm.ads.canShowAds.value).toBe(false)
  })

  it('shows the consent form when it is required, then starts ads', async () => {
    admob.mock.requestConsentInfo.mockResolvedValue(consent({ status: 'REQUIRED' }))
    admob.mock.showConsentForm.mockResolvedValue(consent({ privacyOptionsRequirementStatus: 'REQUIRED' }))
    const wrapper = await startAds()

    expect(admob.mock.showConsentForm).toHaveBeenCalledOnce()
    expect(admob.mock.initialize).toHaveBeenCalledOnce()
    expect(admob.mock.showConsentForm.mock.invocationCallOrder[0]).toBeLessThan(admob.mock.initialize.mock.invocationCallOrder[0]!)
    expect(wrapper.vm.ads.canShowAds.value).toBe(true)
    expect(wrapper.vm.ads.privacyOptionsRequired.value).toBe(true)
  })

  it('skips the form when consent is already known', async () => {
    await startAds()

    expect(admob.mock.showConsentForm).not.toHaveBeenCalled()
    expect(admob.mock.initialize).toHaveBeenCalledOnce()
  })

  it('asks for consent only once when started twice', async () => {
    const wrapper = await startAds()
    await wrapper.vm.ads.start()

    expect(admob.mock.requestConsentInfo).toHaveBeenCalledOnce()
  })

  it('never starts the ads SDK without consent', async () => {
    admob.mock.requestConsentInfo.mockResolvedValue(consent({ status: 'REQUIRED' }))
    admob.mock.showConsentForm.mockResolvedValue(consent({ status: 'REQUIRED', canRequestAds: false }))
    const wrapper = await startAds()

    expect(admob.mock.initialize).not.toHaveBeenCalled()
    expect(wrapper.vm.ads.canShowAds.value).toBe(false)
  })

  it('shows no ads when the consent check fails', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    admob.mock.requestConsentInfo.mockRejectedValue(new Error('No consent message published'))
    const wrapper = await startAds()

    expect(admob.mock.initialize).not.toHaveBeenCalled()
    expect(wrapper.vm.ads.canShowAds.value).toBe(false)
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('[ads]'), expect.any(Error))
    warn.mockRestore()
  })

  it('opens the privacy options form and logs a failure', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const wrapper = await mountSuspended(AdsProbe)

    await wrapper.vm.ads.showPrivacyOptions()
    expect(admob.mock.showPrivacyOptionsForm).toHaveBeenCalledOnce()

    admob.mock.showPrivacyOptionsForm.mockRejectedValueOnce(new Error('closed'))
    await wrapper.vm.ads.showPrivacyOptions()
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('[ads]'), expect.any(Error))
    warn.mockRestore()
  })
})

describe('useAdBanner', () => {
  it('shows nothing before ads can be shown', async () => {
    const wrapper = await mountSuspended(BannerProbe)
    await flushPromises()

    expect(admob.mock.showBanner).not.toHaveBeenCalled()
    wrapper.unmount()
    expect(admob.mock.removeBanner).not.toHaveBeenCalled()
  })

  it('shows a test banner at the top and frees the space under it', async () => {
    await startAds()
    const wrapper = await mountSuspended(BannerProbe)
    await flushPromises()

    expect(admob.mock.showBanner).toHaveBeenCalledWith({
      adId: '',
      isTesting: true,
      adSize: 'ADAPTIVE_BANNER',
      position: 'TOP_CENTER',
      margin: 0,
    })

    admob.sizeListener?.({ width: 360, height: 50 })
    await flushPromises()
    expect(wrapper.find('div').attributes('data-offset')).toBe('58')

    wrapper.unmount()
    await flushPromises()
    expect(admob.mock.removeBanner).toHaveBeenCalledOnce()
    expect(admob.listener.remove).toHaveBeenCalledOnce()
    expect(useState('ads:banner-height').value).toBe(0)
  })

  it('uses the real unit only when the release build turns test ads off', async () => {
    const config = useRuntimeConfig().public
    config.adsTesting = false
    config.admobBannerId = 'ca-app-pub-0000000000000000/1111111111'
    await startAds()
    const wrapper = await mountSuspended(BannerProbe)
    await flushPromises()

    expect(admob.mock.showBanner).toHaveBeenCalledWith(expect.objectContaining({
      adId: 'ca-app-pub-0000000000000000/1111111111',
      isTesting: false,
    }))
    wrapper.unmount()
  })

  it('keeps test ads when the real unit ID is missing', async () => {
    useRuntimeConfig().public.adsTesting = false
    await startAds()
    const wrapper = await mountSuspended(BannerProbe)
    await flushPromises()

    expect(admob.mock.showBanner).toHaveBeenCalledWith(expect.objectContaining({ isTesting: true }))
    wrapper.unmount()
  })

  it('shows the banner once ads become available after the page opened', async () => {
    const wrapper = await mountSuspended(BannerProbe)
    await startAds()
    await flushPromises()

    expect(admob.mock.showBanner).toHaveBeenCalledOnce()
    wrapper.unmount()
  })

  it('removes a banner that finished loading after the page closed', async () => {
    await startAds()
    let finish = () => {}
    admob.mock.showBanner.mockImplementationOnce(async () => new Promise<void>((resolve) => {
      finish = resolve
    }))
    const wrapper = await mountSuspended(BannerProbe)
    wrapper.unmount()
    finish()
    await flushPromises()

    expect(admob.mock.removeBanner).toHaveBeenCalledTimes(2)
  })

  it('logs a banner that fails to show', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    admob.mock.showBanner.mockRejectedValueOnce(new Error('No fill'))
    await startAds()
    const wrapper = await mountSuspended(BannerProbe)
    await flushPromises()

    expect(warn).toHaveBeenCalledWith(expect.stringContaining('[ads]'), expect.any(Error))
    wrapper.unmount()
    warn.mockRestore()
  })
})
