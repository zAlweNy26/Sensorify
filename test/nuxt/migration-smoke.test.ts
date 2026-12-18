import { mountSuspended } from '@nuxt/test-utils/runtime'
import { flushPromises } from '@vue/test-utils'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import BottomTabs from '~/components/BottomTabs.vue'
import MeterBar from '~/components/MeterBar.vue'
import PageSection from '~/components/PageSection.vue'
import SensorChart from '~/components/SensorChart.vue'
import SideNav from '~/components/SideNav.vue'
import StatePanel from '~/components/StatePanel.vue'
import BatteryPage from '~/pages/battery.vue'
import CameraPage from '~/pages/camera.vue'
import ConnectionPage from '~/pages/connection.vue'
import Settings from '~/pages/settings.vue'
import SystemPage from '~/pages/system.vue'

const batteryMock = vi.hoisted(() => ({
  addListener: vi.fn(),
  getInfos: vi.fn(),
  removeAllListeners: vi.fn(),
  start: vi.fn(),
  stop: vi.fn(),
}))

const systemInfoMock = vi.hoisted(() => ({
  addListener: vi.fn(),
  getInfos: vi.fn(),
  removeAllListeners: vi.fn(),
  start: vi.fn(),
  stop: vi.fn(),
}))

const cameraMock = vi.hoisted(() => ({
  getInfos: vi.fn(),
}))

const connectionMock = vi.hoisted(() => ({
  addListener: vi.fn(),
  getInfos: vi.fn(),
  removeAllListeners: vi.fn(),
  requestPermissions: vi.fn(),
  start: vi.fn(),
  stop: vi.fn(),
}))

vi.mock('@danyalwe/capacitor-battery', () => ({ Battery: batteryMock }))
vi.mock('@danyalwe/capacitor-camera', () => ({ CameraInfo: cameraMock }))
vi.mock('@danyalwe/capacitor-systeminfo', () => ({ SystemInfo: systemInfoMock }))
vi.mock('@danyalwe/capacitor-connection', () => ({ Connection: connectionMock }))

function mockDeviceLifecycle() {
  batteryMock.getInfos.mockResolvedValue({
    hasBattery: true,
    technology: 'Li-poly',
    totalCapacity: 5500,
  })
  batteryMock.addListener.mockResolvedValue({
    remove: vi.fn(async () => {}),
  })
  batteryMock.start.mockResolvedValue(undefined)
  batteryMock.stop.mockResolvedValue(undefined)
  batteryMock.removeAllListeners.mockResolvedValue(undefined)

  systemInfoMock.getInfos.mockResolvedValue({
    boardName: 'sun',
    bootloaderVersion: 'unknown',
    brandName: 'Xiaomi',
    cpuCores: {
      maxFreq: [
        {
          cores: 8,
          freq: 2.5,
        },
      ],
    },
    cpuModel: 'Snapdragon 8 Elite',
    deviceID: 'test-device',
    features: ['nfc'],
    locales: ['en-US'],
    manufacturer: 'Xiaomi',
    modelCodeName: 'amethyst',
    modelID: '2506BPN68G',
    osName: 'Android',
    osVersion: '17',
    sdkName: 'HyperOS',
    sdkVersion: 816,
    securityPatch: '2025-11-01',
    supportedABIs: ['arm64-v8a'],
    timezone: 'Europe/Rome',
    totalCores: 8,
    totalHDD: 256_000_000_000,
    totalRAM: 12_000_000_000,
    uiVersion: 'V816',
  })
  systemInfoMock.addListener.mockResolvedValue({
    remove: vi.fn(async () => {}),
  })
  systemInfoMock.start.mockResolvedValue(undefined)
  systemInfoMock.stop.mockResolvedValue(undefined)
  systemInfoMock.removeAllListeners.mockResolvedValue(undefined)
}

describe('nuxt ui migration smoke', () => {
  it('renders MeterBar as an accessible progressbar', async () => {
    const wrapper = await mountSuspended(MeterBar, {
      props: { value: 42, label: 'Battery level' },
    })

    const bar = wrapper.find('[role="progressbar"]')
    expect(bar.exists()).toBe(true)
    expect(bar.attributes('aria-label')).toBe('Battery level')
    expect(bar.attributes('aria-valuenow')).toBe('42')
  })

  it('renders StatePanel through UEmpty', async () => {
    const wrapper = await mountSuspended(StatePanel, {
      props: {
        icon: 'i-ph-check-circle',
        title: 'All available',
        description: 'Every sensor is present.',
        tone: 'success',
      },
    })

    expect(wrapper.text()).toContain('All available')
    expect(wrapper.text()).toContain('Every sensor is present.')
    expect(wrapper.find('h2').text()).toBe('All available')
  })

  it('renders BottomTabs with an active home link', async () => {
    const wrapper = await mountSuspended(BottomTabs)
    const links = wrapper.findAll('a')

    expect(links).toHaveLength(3)
    expect(links[0]?.attributes('aria-current')).toBe('page')
    expect(links[0]?.attributes('href')).toBe('/')
  })

  it('renders SideNav with an active home link', async () => {
    const wrapper = await mountSuspended(SideNav)
    const links = wrapper.findAll('a')

    expect(links).toHaveLength(3)
    expect(links[0]?.attributes('aria-current')).toBe('page')
    expect(links[0]?.attributes('href')).toBe('/')
  })

  it('renders the settings appearance and language controls', async () => {
    const wrapper = await mountSuspended(Settings, { route: '/settings' })

    expect(wrapper.text()).toContain('Appearance')
    expect(wrapper.text()).toContain('Language')
    expect(wrapper.text()).toContain('Keep screen awake')
    expect(wrapper.text()).toContain('Lock screen rotation')
    expect(wrapper.find('[aria-label="Language"]').exists()).toBe(true)
    expect(wrapper.find('a[href="/credits"]').exists()).toBe(false)
  })

  it('renders sections as a plain section with an h2 header', async () => {
    const wrapper = await mountSuspended(PageSection, {
      props: { title: 'Sensors', aside: '23 available' },
      slots: { default: '<p>Body content</p>' },
    })

    expect(wrapper.find('section').exists()).toBe(true)
    expect(wrapper.find('h2').text()).toBe('Sensors')
    expect(wrapper.text()).toContain('23 available')
    expect(wrapper.text()).toContain('Body content')
  })

  it('renders only the body when a section has no title or aside', async () => {
    const wrapper = await mountSuspended(PageSection, {
      slots: { default: '<p>Body content</p>' },
    })

    expect(wrapper.find('section').element.children).toHaveLength(1)
    expect(wrapper.find('section > p').text()).toBe('Body content')
  })

  it('opens the store review link in a new tab', async () => {
    const wrapper = await mountSuspended(Settings, { route: '/settings' })
    const review = wrapper.find('a[href^="https://play.google.com/"]')

    expect(review.attributes('target')).toBe('_blank')
    expect(review.attributes('rel')).toBe('noopener noreferrer')
  })

  it('renders sensor series through UChart', async () => {
    const now = Date.now()
    const samples = [0, 1, 2, 3].map(index => ({
      t: now - (3 - index) * 1000,
      values: [
        Math.sin(index),
      ],
    }))
    const wrapper = await mountSuspended(SensorChart, {
      props: {
        samples,
        windowMs: 30_000,
        labels: ['X'],
        decimals: 2,
      },
    })

    expect(wrapper.find('svg').exists()).toBe(true)
  })

  it('keeps a flat sensor series inside the chart scale', async () => {
    const now = Date.now()
    const wrapper = await mountSuspended(SensorChart, {
      props: {
        samples: [0, 1, 2].map(index => ({
          t: now - index * 1000,
          values: [5],
        })).reverse(),
        windowMs: 30_000,
        labels: ['X'],
        decimals: 2,
      },
    })

    expect(wrapper.find('svg').html()).not.toContain('NaN')
    expect(wrapper.text()).toContain('4.4')
    expect(wrapper.text()).toContain('5.6')
  })

  it('labels closely spaced chart ticks with enough decimals', async () => {
    const now = Date.now()
    const wrapper = await mountSuspended(SensorChart, {
      props: {
        samples: [9.801, 9.809].map((value, index) => ({
          t: now + index * 1000,
          values: [value],
        })),
        windowMs: 30_000,
        labels: ['X'],
        decimals: 2,
      },
    })

    expect(wrapper.text()).toContain('9.802')
    expect(wrapper.text()).toContain('9.804')
  })

  describe('device pages await the plugin start', () => {
    beforeEach(() => {
      vi.clearAllMocks()
      mockDeviceLifecycle()
    })

    it('renders battery content after start resolves', async () => {
      let resolveStart = () => {}
      batteryMock.start.mockReturnValue(new Promise<void>((resolve) => {
        resolveStart = resolve
      }))

      const wrapper = await mountSuspended(BatteryPage)
      await flushPromises()

      expect(wrapper.text()).not.toContain('5,500 mAh')

      resolveStart()
      await flushPromises()

      expect(wrapper.text()).toContain('5,500 mAh')
      expect(wrapper.text()).toContain('Status')
    })

    it('renders system content after start resolves', async () => {
      let resolveStart = () => {}
      systemInfoMock.start.mockReturnValue(new Promise<void>((resolve) => {
        resolveStart = resolve
      }))

      const wrapper = await mountSuspended(SystemPage)
      await flushPromises()

      expect(wrapper.text()).not.toContain('Xiaomi')

      resolveStart()
      await flushPromises()

      expect(wrapper.text()).toContain('Xiaomi')
      expect(wrapper.text()).toContain('Resources')
    })
  })

  describe('camera page', () => {
    beforeEach(() => {
      vi.clearAllMocks()
    })

    it('renders camera resolutions and metadata', async () => {
      cameraMock.getInfos.mockResolvedValue({
        cameras: [
          {
            id: 'back-0',
            facing: 'back',
            maxPhotoResolution: { width: 8160, height: 6144 },
            maxVideoResolution: { width: 3840, height: 2160 },
            photoResolutions: [
              { width: 8160, height: 6144 },
              { width: 4096, height: 3072 },
            ],
            videoResolutions: [
              { width: 3840, height: 2160, maxFrameRate: 60 },
              { width: 1920, height: 1080, maxFrameRate: 120 },
            ],
            flashAvailable: true,
            torchAvailable: true,
            minZoom: 1,
            maxZoom: 8,
            opticalStabilization: true,
            videoStabilization: true,
            videoHdr: true,
            physicalCameraIds: ['back-wide', 'back-tele'],
            sensor: {
              physicalSizeMm: { width: 9.8, height: 7.3 },
              pixelArraySize: { width: 8160, height: 6144 },
              activeArraySize: { width: 8160, height: 6144 },
              orientationDegrees: 90,
              focalLengthsMm: [6.8, 2.2],
              apertures: [1.8, 2.2],
              minFocusDistanceDiopters: 2.5,
              hardwareLevel: 'full',
              capabilities: {
                manualSensor: true,
                raw: true,
                depth: true,
                highResolution: true,
              },
            },
          },
        ],
      })

      const wrapper = await mountSuspended(CameraPage)
      await flushPromises()

      expect(wrapper.text()).toContain('Back')
      expect(wrapper.text()).toContain('50.1 MP')
      expect(wrapper.text()).toContain('8160 × 6144 px')
      expect(wrapper.text()).toContain('3840 × 2160 px')
      expect(wrapper.text()).toContain('Max video frame rate')
      expect(wrapper.text()).toContain('120 fps')
      expect(wrapper.text()).toContain('1–8×')
      expect(wrapper.text()).toContain('Features')
      expect(wrapper.text()).toContain('Flash')
      expect(wrapper.text()).toContain('Torch')
      expect(wrapper.text()).toContain('Optical stabilization')
      expect(wrapper.text()).toContain('Video stabilization')
      expect(wrapper.text()).toContain('HDR video')
      expect(wrapper.text()).not.toContain('Yes')
      expect(wrapper.text()).toContain('back-wide, back-tele')
      expect(wrapper.text()).not.toContain('Supported photo resolutions')

      await wrapper.get('button[aria-expanded="false"]').trigger('click')

      expect(wrapper.text()).toContain('Supported photo resolutions')
      expect(wrapper.text()).toContain('Supported video resolutions')
      expect(wrapper.text()).toContain('Sensor & optics')
      expect(wrapper.text()).toContain('9.8 × 7.3 mm')
      expect(wrapper.text()).toContain('f/1.8, f/2.2')
      expect(wrapper.text()).toContain('Manual sensor controls')
    })

    it('renders cameras without extra metadata', async () => {
      cameraMock.getInfos.mockResolvedValue({
        cameras: [
          {
            id: 'web-0',
            facing: 'unknown',
          },
        ],
      })

      const wrapper = await mountSuspended(CameraPage)
      await flushPromises()

      expect(wrapper.text()).toContain('Camera 1')
      expect(wrapper.text()).toContain('Facing')
      expect(wrapper.text()).not.toContain('Resolutions & details')
      expect(wrapper.text()).not.toContain('Flash')
    })

    it('shows the error state when getInfos rejects', async () => {
      cameraMock.getInfos.mockRejectedValue(new Error('camera failed'))

      const wrapper = await mountSuspended(CameraPage)
      await flushPromises()

      expect(wrapper.text()).toContain('Something went wrong')
      expect(wrapper.text()).toContain('camera failed')
    })
  })

  describe('connection page start failures', () => {
    beforeEach(() => {
      vi.clearAllMocks()
      connectionMock.requestPermissions.mockResolvedValue({ connection: 'granted' })
      connectionMock.getInfos.mockResolvedValue({ sims: [] })
      connectionMock.addListener.mockResolvedValue({
        remove: vi.fn(async () => {}),
      })
      connectionMock.stop.mockResolvedValue(undefined)
      connectionMock.removeAllListeners.mockResolvedValue(undefined)
    })

    it('shows the error state when start rejects', async () => {
      connectionMock.start.mockRejectedValue(new Error('start failed'))

      const wrapper = await mountSuspended(ConnectionPage)
      await flushPromises()

      expect(wrapper.text()).toContain('Something went wrong')
      expect(wrapper.text()).toContain('start failed')
    })
  })
})
