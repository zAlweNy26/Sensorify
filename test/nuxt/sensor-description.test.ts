import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import { flushPromises } from '@vue/test-utils'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import MissingSensorPage from '~/pages/missing/[id].vue'
import SensorPage from '~/pages/sensor/[id].vue'

const sensorsMock = vi.hoisted(() => ({
  addListener: vi.fn(),
  getAvailableSensors: vi.fn(),
  init: vi.fn(),
  removeAllListeners: vi.fn(),
  requestPermissions: vi.fn(),
  start: vi.fn(),
  stop: vi.fn(),
}))

vi.mock('@danyalwe/capacitor-sensors', () => ({ Sensors: sensorsMock }))

// Read from disk: the i18n build step turns an imported locale file into compiled messages.
const english = JSON.parse(readFileSync(join(process.cwd(), 'i18n/locales/en-GB.json'), 'utf8')) as { sensors: Record<string, { about?: string }> }
const sensorTexts = english.sensors

function aboutOf(key: string): string {
  return sensorTexts[key]?.about ?? `missing about for ${key}`
}

describe('sensor description on the sensor page', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    sensorsMock.getAvailableSensors.mockResolvedValue({ sensors: [] })
    sensorsMock.stop.mockResolvedValue(undefined)
    sensorsMock.removeAllListeners.mockResolvedValue(undefined)
  })

  it('explains the sensor above the unavailable notice', async () => {
    const wrapper = await mountSuspended(SensorPage, { route: '/sensor/accelerometer' })
    await flushPromises()
    await vi.waitFor(() => expect(wrapper.text()).toContain('Unavailable'))

    const text = wrapper.text()
    expect(text).toContain(aboutOf('accelerometer'))
    expect(text.indexOf(aboutOf('accelerometer'))).toBeLessThan(text.indexOf('This device doesn\'t report this sensor.'))
    wrapper.unmount()
  })

  it('explains the sensor on its preview page', async () => {
    const wrapper = await mountSuspended(MissingSensorPage, { route: '/missing/pressure' })
    await flushPromises()

    expect(wrapper.text()).toContain(aboutOf('pressure'))
    wrapper.unmount()
  })
})
