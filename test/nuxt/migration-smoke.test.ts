import { mountSuspended } from '@nuxt/test-utils/runtime'
import { flushPromises } from '@vue/test-utils'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import AppBar from '~/components/AppBar.vue'
import BottomTabs from '~/components/BottomTabs.vue'
import MeterBar from '~/components/MeterBar.vue'
import PageSection from '~/components/PageSection.vue'
import SensorChart from '~/components/SensorChart.vue'
import StatePanel from '~/components/StatePanel.vue'
import ThemeButton from '~/components/ThemeButton.vue'
import BatteryPage from '~/pages/battery.vue'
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

const connectionMock = vi.hoisted(() => ({
  addListener: vi.fn(),
  getInfos: vi.fn(),
  removeAllListeners: vi.fn(),
  requestPermissions: vi.fn(),
  start: vi.fn(),
  stop: vi.fn(),
}))

vi.mock('@danyalwe/capacitor-battery', () => ({ Battery: batteryMock }))
vi.mock('@danyalwe/capacitor-systeminfo', () => ({ SystemInfo: systemInfoMock }))
vi.mock('@danyalwe/capacitor-connection', () => ({ Connection: connectionMock }))

function mockDeviceLifecycle() {
  batteryMock.getInfos.mockResolvedValue({
    hasBattery: true,
    technology: 'Li-poly',
    totalCapacity: 5500,
  })
  batteryMock.addListener.mockResolvedValue({
    remove: vi.fn(),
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
    remove: vi.fn(),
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

  it('centers the icon in icon-only buttons', async () => {
    const wrapper = await mountSuspended(ThemeButton)
    const button = wrapper.find('button')

    expect(button.exists()).toBe(true)
    expect(button.classes()).toContain('justify-center')
  })

  it('renders the settings appearance and language controls', async () => {
    const wrapper = await mountSuspended(Settings, { route: '/settings' })

    expect(wrapper.text()).toContain('Appearance')
    expect(wrapper.text()).toContain('Language')
    expect(wrapper.findAll('[role="radiogroup"]').length).toBe(1)
  })

  it('renders the app bar through UHeader', async () => {
    const wrapper = await mountSuspended(AppBar, { route: '/' })

    expect(wrapper.find('header').exists()).toBe(true)
    expect(wrapper.text()).toContain('Sensorify')
  })

  it('renders sections through UPageSection', async () => {
    const wrapper = await mountSuspended(PageSection, {
      props: { title: 'Sensors', aside: '23 available' },
      slots: { default: '<p>Body content</p>' },
    })

    expect(wrapper.find('section').exists()).toBe(true)
    expect(wrapper.find('h2').text()).toBe('Sensors')
    expect(wrapper.text()).toContain('23 available')
    expect(wrapper.text()).toContain('Body content')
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
        unit: 'm/s²',
        decimals: 2,
      },
    })

    expect(wrapper.find('svg').exists()).toBe(true)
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

  describe('connection page start failures', () => {
    beforeEach(() => {
      vi.clearAllMocks()
      connectionMock.requestPermissions.mockResolvedValue({ connection: 'granted' })
      connectionMock.getInfos.mockResolvedValue({ sims: [] })
      connectionMock.addListener.mockResolvedValue({
        remove: vi.fn(),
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
