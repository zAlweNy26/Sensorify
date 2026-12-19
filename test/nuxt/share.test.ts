import type { ShareOptions } from '@capacitor/share'
import type { VueWrapper } from '@vue/test-utils'
import type { Component } from 'vue'
import { mockNuxtImport, mountSuspended } from '@nuxt/test-utils/runtime'
import { flushPromises } from '@vue/test-utils'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import BatteryPage from '~/pages/battery.vue'
import CameraPage from '~/pages/camera.vue'
import ConnectionPage from '~/pages/connection.vue'
import GpsPage from '~/pages/gps.vue'
import SensorPage from '~/pages/sensor/[id].vue'
import SoundPage from '~/pages/sound.vue'
import SystemPage from '~/pages/system.vue'

const { share, writeFile, rmdir, renderShareCard, addToast, platform } = vi.hoisted(() => ({
  share: vi.fn<(options: ShareOptions) => Promise<unknown>>(),
  writeFile: vi.fn(),
  rmdir: vi.fn(),
  renderShareCard: vi.fn(),
  addToast: vi.fn(),
  platform: { value: 'android' },
}))

vi.mock('maplibre-gl', () => ({}))
vi.mock('@capacitor/share', () => ({
  Share: { share },
}))
vi.mock('@capacitor/filesystem', () => ({
  Directory: { Cache: 'CACHE' },
  Filesystem: { writeFile, rmdir },
}))
vi.mock('~/utils/platform', () => ({
  getAppPlatform: () => platform.value,
  hasWebMicrophone: () => true,
}))
// The test DOM has no canvas.
vi.mock('~/utils/shareCard', () => ({ renderShareCard }))
mockNuxtImport('isDemoMode', () => () => true)
mockNuxtImport('useToast', () => () => ({ add: addToast }))

const shareButton = (wrapper: VueWrapper) => wrapper.find('button[aria-label="Share"]')

async function sharedText(page: Component, route: string): Promise<string> {
  const wrapper = await mountSuspended(page, { route })
  await flushPromises()
  await shareButton(wrapper).trigger('click')
  await flushPromises()
  wrapper.unmount()
  return share.mock.calls[0]![0].text ?? ''
}

describe('sharing a reading', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    platform.value = 'android'
    share.mockResolvedValue({})
    rmdir.mockResolvedValue(undefined)
    writeFile.mockResolvedValue({ uri: 'file:///cache/share/card.png' })
    renderShareCard.mockResolvedValue('cG5n')
  })

  it.each<[string, Component, string[]]>([
    [
      '/sensor/accelerometer',
      SensorPage,
      [
        'Accelerometer · Sensorify',
        'Resultant: ',
        'X: ',
        'm/s²',
      ],
    ],
    [
      '/sound',
      SoundPage,
      [
        'Sound meter',
        ' dB',
        'Amplitude: ',
        'Min: ',
        'Max: ',
        'Avg: ',
      ],
    ],
    [
      '/battery',
      BatteryPage,
      [
        'Battery',
        ' %',
        'Temperature: ',
        'Health: ',
      ],
    ],
    [
      '/gps',
      GpsPage,
      ['GPS', 'Accuracy: ', 'Speed: '],
    ],
    [
      '/connection',
      ConnectionPage,
      ['Connection', 'Wi-Fi · Signal: '],
    ],
    [
      '/system',
      SystemPage,
      ['Pixel 8', 'Operating system: Android 15', 'Memory: '],
    ],
    [
      '/camera',
      CameraPage,
      ['Camera', 'Back: 50.1 MP · 3840 × 2160 px'],
    ],
  ])('shares the values of %s as text and image, marked as sample data', async (route, page, parts) => {
    const text = await sharedText(page, route)

    for (const part of [...parts, '(Preview data)'])
      expect(text).toContain(part)
    expect(text).not.toMatch(/NaN|undefined|null|—|\[object|\b(?:common|connection|battery|camera|sensors)\.[a-z]/)
    expect(share.mock.calls[0]![0].files).toEqual(['file:///cache/share/card.png'])
  })

  it('never shares what identifies the user, the network or the device', async () => {
    const { network } = demoConnectionData({ carrier: 'Demo', ssid: 'CasaDany' })
    const connection = await sharedText(ConnectionPage, '/connection')
    share.mockClear()
    const system = await sharedText(SystemPage, '/system')

    const secrets = [
      network?.wifi?.ssid,
      network?.wifi?.bssid,
      ...network?.link?.ipAddresses ?? [],
    ]
    expect(secrets.filter(Boolean).length).toBeGreaterThan(2)
    for (const secret of secrets)
      expect(connection).not.toContain(secret)
    expect(system).not.toContain(demoSystemInfo().deviceID)
  })

  it('leaves out the unit when there is no main value', () => {
    const text = shareText({
      title: 'Magnetometer',
      unit: 'µT',
      rows: [
        { label: 'V1', value: '3 µT' },
      ],
      time: '11:30',
    })

    expect(text).toBe('Magnetometer · Sensorify\nV1: 3 µT\n11:30')
  })

  it('leaves out the statistics of a sensor', async () => {
    const text = await sharedText(SensorPage, '/sensor/accelerometer')

    expect(text).not.toMatch(/\b(?:Min|Max|Avg)\b/)
  })

  it('still shares when there is no earlier image to delete', async () => {
    rmdir.mockRejectedValue(new Error('Folder does not exist'))

    await sharedText(BatteryPage, '/battery')

    expect(share).toHaveBeenCalledOnce()
    expect(addToast).not.toHaveBeenCalled()
  })

  it('stays silent when the share sheet is closed', async () => {
    share.mockRejectedValue(new Error('Share canceled'))

    await sharedText(BatteryPage, '/battery')

    expect(addToast).not.toHaveBeenCalled()
  })

  it('reports a failure and allows another try', async () => {
    vi.spyOn(console, 'error').mockImplementationOnce(() => {})
    share.mockRejectedValue(new Error('Error sharing item'))
    const wrapper = await mountSuspended(BatteryPage, { route: '/battery' })
    await flushPromises()

    await shareButton(wrapper).trigger('click')
    await flushPromises()

    expect(addToast).toHaveBeenCalledWith(expect.objectContaining({ color: 'error' }))
    expect(shareButton(wrapper).attributes('disabled')).toBeUndefined()
  })

  it('hides the button in browsers that cannot share', async () => {
    platform.value = 'web'
    const wrapper = await mountSuspended(BatteryPage, { route: '/battery' })
    await flushPromises()

    expect(shareButton(wrapper).exists()).toBe(false)
  })
})
