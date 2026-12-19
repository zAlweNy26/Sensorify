import type { SensorResult } from '@danyalwe/capacitor-sensors'
import type { VueWrapper } from '@vue/test-utils'
import { mockNuxtImport, mountSuspended } from '@nuxt/test-utils/runtime'
import { flushPromises } from '@vue/test-utils'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useRouter } from '#imports'
import HomePage from '~/pages/index.vue'
import SensorPage from '~/pages/sensor/[id].vue'

const { sensorsMock, mode } = vi.hoisted(() => ({
  sensorsMock: {
    addListener: vi.fn(),
    getAvailableSensors: vi.fn(),
    init: vi.fn(),
    requestPermissions: vi.fn(),
    start: vi.fn(),
    stop: vi.fn(),
  },
  mode: { demo: false, platform: 'android' },
}))

vi.mock('@danyalwe/capacitor-sensors', () => ({ Sensors: sensorsMock }))
vi.mock('~/utils/platform', () => ({
  getAppPlatform: () => mode.platform,
  hasWebMicrophone: () => true,
}))
mockNuxtImport('isDemoMode', () => () => mode.demo)

const G = 9.81
const COMPASS = 'svg[aria-label^="Compass dial"]'
const LEVEL = 'svg[aria-label^="Bubble level"]'
let emit: ((data: SensorResult) => void) | undefined

async function mountLive(route: string, values: number[], selector: string) {
  const wrapper = await mountSuspended(SensorPage, { route })
  await flushPromises()
  emit?.({ values })
  await vi.waitFor(() => expect(wrapper.find(selector).attributes('aria-label')).toContain('°'))
  return wrapper
}

const label = (wrapper: VueWrapper, selector: string) => wrapper.find(selector).attributes('aria-label')

beforeEach(() => {
  vi.clearAllMocks()
  mode.demo = false
  mode.platform = 'android'
  emit = undefined
  sensorsMock.getAvailableSensors.mockResolvedValue({
    sensors: ['ABSOLUTE_ORIENTATION', 'ACCELEROMETER'],
  })
  sensorsMock.init.mockResolvedValue({
    infos: { name: 'Test' },
  })
  sensorsMock.requestPermissions.mockResolvedValue({ sensors: 'granted' })
  sensorsMock.addListener.mockImplementation(async (_type: string, callback: (data: SensorResult) => void) => {
    emit = callback
    return {
      remove: vi.fn(async () => {}),
    }
  })
  sensorsMock.start.mockResolvedValue(undefined)
  sensorsMock.stop.mockResolvedValue(undefined)
})

describe('compass on the orientation sensor page', () => {
  it('shows the heading in degrees and as a cardinal point', async () => {
    const wrapper = await mountLive('/sensor/absoluteOrientation', [Math.PI / 2, 0, 0], COMPASS)

    expect(label(wrapper, COMPASS)).toBe('Compass dial, 90° E')
    expect(wrapper.text()).toContain('Compass')
    expect(wrapper.text()).toContain('Magnetic north')
    expect(wrapper.text()).toContain('figure 8')
    wrapper.unmount()
  })

  it('eases towards a new heading and clears it when the reading is lost', async () => {
    const wrapper = await mountLive('/sensor/absoluteOrientation', [0, 0, 0], COMPASS)
    expect(label(wrapper, COMPASS)).toBe('Compass dial, 0° N')

    emit?.({
      values: [Math.PI / 2, 0, 0],
    })
    await vi.waitFor(() => expect(label(wrapper, COMPASS)).toBe('Compass dial, 45° NE'))

    emit?.({
      values: [Number.NaN, 0, 0],
    })
    await vi.waitFor(() => expect(label(wrapper, COMPASS)).toBe('Compass dial, —'))
    wrapper.unmount()
  })

  it('stays hidden when the phone has no orientation sensor', async () => {
    sensorsMock.getAvailableSensors.mockResolvedValue({
      sensors: ['ACCELEROMETER'],
    })
    const wrapper = await mountSuspended(SensorPage, { route: '/sensor/absoluteOrientation' })
    await flushPromises()

    expect(wrapper.text()).toContain('Unavailable')
    expect(wrapper.find(COMPASS).exists()).toBe(false)
    wrapper.unmount()
  })

  it('is not shown on other sensor pages', async () => {
    const wrapper = await mountLive('/sensor/accelerometer', [0, 0, G], LEVEL)

    expect(wrapper.find(COMPASS).exists()).toBe(false)
    wrapper.unmount()
  })
})

describe('level on the accelerometer page', () => {
  it('shows a flat phone as level', async () => {
    const wrapper = await mountLive('/sensor/accelerometer', [0, 0, G], LEVEL)

    expect(wrapper.find(LEVEL).classes()).toContain('text-app-ok')
    expect(wrapper.text()).not.toContain('Tilted')
    expect(wrapper.text()).toContain('Front to back')
    wrapper.unmount()
  })

  it('shows the side tilt with the sign of the raised edge', async () => {
    const side = Math.SQRT1_2 * G
    const wrapper = await mountLive('/sensor/accelerometer', [-side, 0, side], LEVEL)

    expect(wrapper.text()).toContain('Tilted')
    expect(label(wrapper, LEVEL)).toBe('Bubble level: 0.0° front to back, -45.0° side to side')
    wrapper.unmount()
  })

  it('reads iPhone gravity, which points the other way', async () => {
    mode.platform = 'ios'
    const side = Math.SQRT1_2 * G
    const wrapper = await mountLive('/sensor/accelerometer', [-side, 0, -side], LEVEL)

    expect(label(wrapper, LEVEL)).toBe('Bubble level: 0.0° front to back, 45.0° side to side')
    wrapper.unmount()
  })

  it('is not shown on the orientation page', async () => {
    const wrapper = await mountLive('/sensor/absoluteOrientation', [0, 0, 0], COMPASS)

    expect(wrapper.find(LEVEL).exists()).toBe(false)
    wrapper.unmount()
  })
})

describe('layout', () => {
  it.each([
    [
      '/sensor/absoluteOrientation',
      [0, 0, 0],
      COMPASS,
    ],
    [
      '/sensor/accelerometer',
      [0, 0, G],
      LEVEL,
    ],
  ])('puts the tool on %s above the chart', async (route, values, selector) => {
    const wrapper = await mountLive(route, values, selector)
    const html = wrapper.html()
    const tool = html.indexOf(wrapper.find(selector).attributes('aria-label')!)
    const chart = html.indexOf('Line chart over time')

    expect(chart).toBeGreaterThan(-1)
    expect(tool).toBeGreaterThan(-1)
    expect(tool).toBeLessThan(chart)
    wrapper.unmount()
  })
})

describe('one way in per sensor', () => {
  it('has no separate compass or level page or home tile', async () => {
    mode.demo = true
    const wrapper = await mountSuspended(HomePage, { route: '/' })
    await flushPromises()

    expect(wrapper.find('a[href="/compass"]').exists()).toBe(false)
    expect(wrapper.find('a[href="/level"]').exists()).toBe(false)
    expect(wrapper.find('a[href="/sensor/absoluteOrientation"]').exists()).toBe(true)
    expect(wrapper.find('a[href="/sensor/accelerometer"]').exists()).toBe(true)
    expect(useRouter().resolve('/compass').name).not.toBe('compass')
    expect(useRouter().resolve('/level').name).not.toBe('level')
    wrapper.unmount()
  })
})
