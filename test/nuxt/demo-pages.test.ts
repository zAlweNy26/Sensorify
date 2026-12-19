import type { Component } from 'vue'
import { mockNuxtImport, mountSuspended } from '@nuxt/test-utils/runtime'
import { flushPromises } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import App from '~/app.vue'
import BatteryPage from '~/pages/battery.vue'
import CameraPage from '~/pages/camera.vue'
import ConnectionPage from '~/pages/connection.vue'
import GpsPage from '~/pages/gps.vue'
import HomePage from '~/pages/index.vue'
import MissingPage from '~/pages/missing/index.vue'
import PrivacyPage from '~/pages/privacy.vue'
import SensorPage from '~/pages/sensor/[id].vue'
import SoundPage from '~/pages/sound.vue'
import SystemPage from '~/pages/system.vue'

vi.mock('maplibre-gl', () => ({}))
// The `?demo` flag only works in development builds.
mockNuxtImport('isDemoMode', () => () => true)

describe('demo mode', () => {
  it.each<[string, Component, string[]]>([
    [
      '/',
      HomePage,
      ['Preview', 'Accelerometer', 'dBm', '%'],
    ],
    [
      '/battery',
      BatteryPage,
      ['mAh', '°C', 'Status'],
    ],
    [
      '/connection',
      ConnectionPage,
      ['Online', 'dBm', 'Mbps', 'IPv4'],
    ],
    [
      '/system',
      SystemPage,
      ['Memory', 'GB /', 'GHz'],
    ],
    [
      '/camera',
      CameraPage,
      ['Camera 1', 'MP'],
    ],
    [
      '/gps',
      GpsPage,
      ['Live', 'Latitude'],
    ],
    [
      '/sound',
      SoundPage,
      ['Preview', 'dB', 'dBFS'],
    ],
    [
      '/missing',
      MissingPage,
      ['All sensors available'],
    ],
    [
      '/privacy',
      PrivacyPage,
      ['2026'],
    ],
    [
      '/sensor/accelerometer',
      SensorPage,
      [
        'Preview',
        'Live',
        'm/s²',
        'Resultant',
        'Front to back',
        'Side to side',
      ],
    ],
    [
      '/sensor/absoluteOrientation',
      SensorPage,
      [
        'Preview',
        'Compass',
        '°',
        'Magnetic north',
      ],
    ],
  ])('renders %s without untranslated labels', async (route, page, texts) => {
    const wrapper = await mountSuspended(page, { route })
    await flushPromises()

    for (const text of texts)
      expect(wrapper.text()).toContain(text)
    expect(wrapper.text()).not.toMatch(/NaN|undefined|\[object|\b(?:common|compass|connection|battery|camera|features|level|sensors|sound)\.[a-z]/)
    wrapper.unmount()
  })

  it.each([
    ['/sound', 'Sound'],
    ['/sensor/accelerometer', 'Accelerometer'],
  ])('exposes the page title to screen readers without a top bar on %s', async (route, title) => {
    const wrapper = await mountSuspended(App, { route })

    expect(wrapper.find('h1').text()).toContain(title)
    expect(wrapper.find('header').exists()).toBe(false)
    wrapper.unmount()
  })
})

describe('home group filter', () => {
  it('filters sensors and returns to all when pressed again', async () => {
    const wrapper = await mountSuspended(HomePage, { route: '/' })
    await flushPromises()
    const sensorLinks = () => wrapper.findAll('a[href^="/sensor/"]').length
    const total = sensorLinks()
    const option = () => wrapper.find('[role="group"]').findAll('button')[1]!

    await option().trigger('click')
    expect(sensorLinks()).toBeLessThan(total)
    expect(option().attributes('data-state')).toBe('on')

    await option().trigger('click')
    expect(sensorLinks()).toBe(total)
  })
})
