import { mountSuspended } from '@nuxt/test-utils/runtime'
import { flushPromises } from '@vue/test-utils'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import SystemPage from '~/pages/system.vue'

const systemInfoMock = vi.hoisted(() => ({
  addListener: vi.fn(),
  getInfos: vi.fn(),
  removeAllListeners: vi.fn(),
  start: vi.fn(),
  stop: vi.fn(),
}))

vi.mock('@danyalwe/capacitor-systeminfo', () => ({ SystemInfo: systemInfoMock }))

function mockSystemInfo(extra: Record<string, unknown> = {}) {
  systemInfoMock.getInfos.mockResolvedValue({
    boardName: 'sun',
    bootloaderVersion: 'unknown',
    brandName: 'Xiaomi',
    cpuCores: {
      maxFreq: [
        { cores: 8, freq: 2.5 },
      ],
    },
    cpuModel: 'Snapdragon 8 Elite',
    deviceID: 'test-device',
    features: [],
    locales: ['en-US'],
    manufacturer: 'Xiaomi',
    modelCodeName: 'amethyst',
    modelID: '2506BPN68G',
    osName: 'Android',
    osVersion: '17',
    sdkName: 'HyperOS',
    sdkVersion: 816,
    securityPatch: '2026-11-01',
    supportedABIs: ['arm64-v8a'],
    timezone: 'Europe/Rome',
    totalCores: 8,
    totalHDD: 256_000_000_000,
    totalRAM: 12_000_000_000,
    uiVersion: 'V816',
    usedRAM: 4_000_000_000,
    usedHDD: 100_000_000_000,
    usedSD: 0,
    ...extra,
  })
  systemInfoMock.addListener.mockResolvedValue({
    remove: vi.fn(async () => {}),
  })
  systemInfoMock.start.mockResolvedValue(undefined)
  systemInfoMock.stop.mockResolvedValue(undefined)
  systemInfoMock.removeAllListeners.mockResolvedValue(undefined)
}

describe('system page', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('hides the SD card row when the plugin reports no removable card', async () => {
    mockSystemInfo()

    const wrapper = await mountSuspended(SystemPage)
    await flushPromises()

    expect(wrapper.text()).toContain('Internal storage')
    expect(wrapper.text()).not.toContain('SD card')
  })

  it('shows the SD card row when the plugin reports a removable card', async () => {
    mockSystemInfo({ totalSD: 64_000_000_000, usedSD: 16_000_000_000 })

    const wrapper = await mountSuspended(SystemPage)
    await flushPromises()

    expect(wrapper.text()).toContain('SD card')
  })

  it('formats the security patch date instead of showing the raw value', async () => {
    mockSystemInfo()

    const wrapper = await mountSuspended(SystemPage)
    await flushPromises()

    expect(wrapper.text()).toContain('1 November 2026')
    expect(wrapper.text()).not.toContain('2026-11-01')
  })
})
