import type { PluginListenerHandle } from '@capacitor/core'
import {
  AdMob,
  AdmobConsentStatus,
  BannerAdPluginEvents,
  BannerAdPosition,
  BannerAdSize,
} from '@capacitor-community/admob'

/** Space under the banner, so taps near the top of the page do not land on the ad. */
const BANNER_GAP = 8

/** Consent first (Google UMP), then the ads SDK. Android only. */
export function useAds() {
  const canShowAds = useState('ads:can-show', () => false)
  const privacyOptionsRequired = useState('ads:privacy-options', () => false)
  const bannerHeight = useState('ads:banner-height', () => 0)

  async function start() {
    if (getAppPlatform() !== 'android' || canShowAds.value)
      return

    try {
      let info = await AdMob.requestConsentInfo()
      if (info.status === AdmobConsentStatus.REQUIRED && info.isConsentFormAvailable)
        info = await AdMob.showConsentForm()

      privacyOptionsRequired.value = String(info.privacyOptionsRequirementStatus) === 'REQUIRED'
      if (!info.canRequestAds)
        return

      await AdMob.initialize()
      canShowAds.value = true
    }
    catch (error) {
      // Without a published consent message the check fails; the app works without ads.
      console.warn('[ads] Consent or setup failed, no ads this session', error)
    }
  }

  async function showPrivacyOptions() {
    try {
      await AdMob.showPrivacyOptionsForm()
    }
    catch (error) {
      console.warn('[ads] Failed to open the privacy options form', error)
    }
  }

  return {
    canShowAds: readonly(canShowAds),
    privacyOptionsRequired: readonly(privacyOptionsRequired),
    /** Written by useAdBanner when the banner's size changes. */
    bannerHeight,
    /** Space the app keeps free under the status bar while a banner shows. */
    bannerOffset: computed(() => bannerHeight.value > 0
      ? bannerHeight.value + BANNER_GAP
      : 0),
    start,
    showPrivacyOptions,
  }
}

/**
 * Shows one banner at the top of the screen while the calling page is open.
 * The plugin adds the status-bar inset itself; app.vue pads the app by `bannerOffset`.
 */
export function useAdBanner() {
  const { canShowAds, bannerHeight } = useAds()
  const { adsTesting, admobBannerId } = useRuntimeConfig().public
  // A release build without a unit ID still shows test ads, never an empty request.
  const isTesting = adsTesting || !admobBannerId
  let listener: Promise<PluginListenerHandle> | undefined
  let closed = false

  async function show() {
    listener = AdMob.addListener(BannerAdPluginEvents.SizeChanged, (size) => {
      bannerHeight.value = closed
        ? 0
        : size.height
    })
    try {
      await AdMob.showBanner({
        adId: admobBannerId,
        isTesting,
        adSize: BannerAdSize.ADAPTIVE_BANNER,
        position: BannerAdPosition.TOP_CENTER,
        margin: 0,
      })
      // The page closed while the banner was loading. Unmount ran before the banner existed, so it could not remove it.
      if (closed)
        await AdMob.removeBanner()
    }
    catch (error) {
      console.warn('[ads] Failed to show the banner', error)
    }
  }

  watch(canShowAds, (ready) => {
    if (ready && !listener)
      void show()
  }, { immediate: true })

  onBeforeUnmount(() => {
    closed = true
    bannerHeight.value = 0
    if (!listener)
      return
    void listener.then(async handle => handle.remove())
    AdMob.removeBanner().catch((error: unknown) => {
      console.warn('[ads] Failed to remove the banner', error)
    })
  })
}
