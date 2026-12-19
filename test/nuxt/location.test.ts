import { Capacitor } from '@capacitor/core'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import { flushPromises } from '@vue/test-utils'
import { afterAll, beforeEach, describe, expect, it, vi } from 'vitest'
import GpsPage from '~/pages/gps.vue'
import HomePage from '~/pages/index.vue'

const geolocationMock = vi.hoisted(() => ({
  checkPermissions: vi.fn(),
  clearWatch: vi.fn(),
  getCurrentPosition: vi.fn(),
  requestPermissions: vi.fn(),
  watchPosition: vi.fn(),
}))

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

const cameraMock = vi.hoisted(() => ({
  getInfos: vi.fn(),
}))

const sensorsMock = vi.hoisted(() => ({
  getAvailableSensors: vi.fn(),
}))

const maplibreMock = vi.hoisted(() => {
  const maps: unknown[] = []

  class MockMap {
    on = vi.fn()
    once = vi.fn((event: string, callback: () => void) => {
      if (event === 'load')
        callback()
    })

    setStyle = vi.fn()
    easeTo = vi.fn()
    remove = vi.fn()
    options: unknown

    constructor(options: unknown) {
      this.options = options
      maps.push(this)
    }
  }

  class MockMarker {
    setLngLat = vi.fn(() => this)
    addTo = vi.fn(() => this)
  }

  return { Map: MockMap, Marker: MockMarker, maps }
})

vi.mock('@capacitor/geolocation', () => ({ Geolocation: geolocationMock }))
vi.mock('@danyalwe/capacitor-battery', () => ({ Battery: batteryMock }))
vi.mock('@danyalwe/capacitor-camera', () => ({ CameraInfo: cameraMock }))
vi.mock('@danyalwe/capacitor-connection', () => ({ Connection: connectionMock }))
vi.mock('@danyalwe/capacitor-sensors', () => ({ Sensors: sensorsMock }))
vi.mock('@danyalwe/capacitor-systeminfo', () => ({ SystemInfo: systemInfoMock }))
vi.mock('maplibre-gl', () => ({
  Map: maplibreMock.Map,
  Marker: maplibreMock.Marker,
  setWorkerUrl: vi.fn(),
}))

const platformSpy = vi.spyOn(Capacitor, 'getPlatform')

function makePosition(overrides: Record<string, unknown> = {}) {
  return {
    timestamp: 1_700_000_000_000,
    coords: {
      altitude: 52,
      altitudeAccuracy: 4,
      accuracy: 7.5,
      heading: null,
      latitude: 41.9028,
      longitude: 12.4964,
      speed: 1.4,
      ...overrides,
    },
  }
}

function mockDeviceLifecycle() {
  batteryMock.getInfos.mockResolvedValue({ hasBattery: true })
  batteryMock.addListener.mockResolvedValue({
    remove: vi.fn(async () => {}),
  })
  batteryMock.start.mockResolvedValue(undefined)
  batteryMock.stop.mockResolvedValue(undefined)
  batteryMock.removeAllListeners.mockResolvedValue(undefined)

  systemInfoMock.getInfos.mockResolvedValue({ features: [], locales: [] })
  systemInfoMock.addListener.mockResolvedValue({
    remove: vi.fn(async () => {}),
  })
  systemInfoMock.start.mockResolvedValue(undefined)
  systemInfoMock.stop.mockResolvedValue(undefined)
  systemInfoMock.removeAllListeners.mockResolvedValue(undefined)

  connectionMock.getInfos.mockResolvedValue({ sims: [] })
  connectionMock.addListener.mockResolvedValue({
    remove: vi.fn(async () => {}),
  })
  connectionMock.requestPermissions.mockResolvedValue({ connection: 'granted' })
  connectionMock.start.mockResolvedValue(undefined)
  connectionMock.stop.mockResolvedValue(undefined)
  connectionMock.removeAllListeners.mockResolvedValue(undefined)

  cameraMock.getInfos.mockResolvedValue({ cameras: [] })
  sensorsMock.getAvailableSensors.mockResolvedValue({ sensors: [] })
}

type WatchCallback = (position: ReturnType<typeof makePosition> | null, error?: unknown) => void

const QUICK_POSITION_OPTIONS = { enableHighAccuracy: false, maximumAge: 300000, timeout: 3000 }

function captureWatch() {
  const watch: { callback?: WatchCallback } = {}
  geolocationMock.watchPosition.mockImplementation(async (_options: unknown, callback: WatchCallback) => {
    watch.callback = callback
    return 'watch-1'
  })
  return watch
}

function deferred<T>() {
  let resolve!: (value: T) => void
  const promise = new Promise<T>((res) => {
    resolve = res
  })
  return { promise, resolve }
}

function hasSkeleton(wrapper: { find: (selector: string) => { exists: () => boolean } }) {
  return wrapper.find('[aria-busy="true"]').exists()
}

function geolocationGranted() {
  return {
    coarseLocation: 'granted',
    location: 'granted',
  }
}

beforeEach(() => {
  vi.clearAllMocks()
  maplibreMock.maps.length = 0
  mockDeviceLifecycle()
  platformSpy.mockReturnValue('android')
  geolocationMock.checkPermissions.mockResolvedValue({
    coarseLocation: 'prompt',
    location: 'prompt',
  })
  geolocationMock.requestPermissions.mockResolvedValue(geolocationGranted())
  geolocationMock.getCurrentPosition.mockResolvedValue(makePosition())
  geolocationMock.watchPosition.mockResolvedValue('watch-1')
  geolocationMock.clearWatch.mockResolvedValue(undefined)
})

afterAll(() => {
  platformSpy.mockRestore()
})

describe('home GPS card', () => {
  it('shows permission needed without prompting when permission is not granted', async () => {
    const wrapper = await mountSuspended(HomePage, { route: '/' })
    await flushPromises()

    expect(geolocationMock.checkPermissions).toHaveBeenCalledTimes(1)
    expect(geolocationMock.requestPermissions).not.toHaveBeenCalled()
    expect(geolocationMock.getCurrentPosition).not.toHaveBeenCalled()
    const card = wrapper.find('a[href="/gps"]')
    expect(card.exists()).toBe(true)
    expect(card.text()).toContain('Permission needed')
    expect(card.text()).toContain('Tap to open')

    wrapper.unmount()
  })

  it('treats browsers without the Permissions API as permission needed without prompting', async () => {
    geolocationMock.checkPermissions.mockRejectedValue(new Error('Permissions API not available in this browser'))

    const wrapper = await mountSuspended(HomePage, { route: '/' })
    await flushPromises()

    expect(geolocationMock.requestPermissions).not.toHaveBeenCalled()
    expect(geolocationMock.getCurrentPosition).not.toHaveBeenCalled()
    expect(wrapper.find('a[href="/gps"]').text()).toContain('Permission needed')

    wrapper.unmount()
  })

  it('fetches a single fix and shows ready status when permission is granted', async () => {
    geolocationMock.checkPermissions.mockResolvedValue(geolocationGranted())

    const wrapper = await mountSuspended(HomePage, { route: '/' })
    await flushPromises()

    expect(geolocationMock.getCurrentPosition).toHaveBeenCalledWith({
      enableHighAccuracy: true,
      maximumAge: 0,
      timeout: 10000,
    })
    expect(geolocationMock.requestPermissions).not.toHaveBeenCalled()
    expect(geolocationMock.watchPosition).not.toHaveBeenCalled()
    const card = wrapper.find('a[href="/gps"]')
    expect(card.text()).toContain('Ready')
    expect(card.text()).toContain('Tap to open')
    expect(card.text()).not.toContain('41.90280')

    wrapper.unmount()
  })

  it('shows permission needed without prompting when permission is denied', async () => {
    geolocationMock.checkPermissions.mockResolvedValue({
      coarseLocation: 'denied',
      location: 'denied',
    })

    const wrapper = await mountSuspended(HomePage, { route: '/' })
    await flushPromises()

    expect(geolocationMock.requestPermissions).not.toHaveBeenCalled()
    expect(geolocationMock.getCurrentPosition).not.toHaveBeenCalled()
    expect(wrapper.find('a[href="/gps"]').text()).toContain('Permission needed')

    wrapper.unmount()
  })

  it('shows unavailable when location services are off', async () => {
    geolocationMock.checkPermissions.mockRejectedValue({ code: 'OS-PLUG-GLOC-0007' })

    const wrapper = await mountSuspended(HomePage, { route: '/' })
    await flushPromises()

    expect(geolocationMock.getCurrentPosition).not.toHaveBeenCalled()
    expect(wrapper.find('a[href="/gps"]').text()).toContain('Unavailable')

    wrapper.unmount()
  })
})

describe('gps page', () => {
  it('requests permission, watches live position and clears the watch on unmount', async () => {
    geolocationMock.getCurrentPosition.mockReturnValue(new Promise(() => {}))
    const watch = captureWatch()

    const wrapper = await mountSuspended(GpsPage, { route: '/gps' })
    await flushPromises()

    expect(geolocationMock.requestPermissions).toHaveBeenCalledWith({
      permissions: ['location'],
    })
    expect(geolocationMock.watchPosition).toHaveBeenCalledWith(
      { enableHighAccuracy: true, maximumAge: 0, timeout: 10000 },
      expect.any(Function),
    )
    expect(geolocationMock.getCurrentPosition).toHaveBeenCalledWith(QUICK_POSITION_OPTIONS)
    expect(hasSkeleton(wrapper)).toBe(true)
    expect(wrapper.text()).not.toContain('Waiting for a fix')

    watch.callback?.(makePosition())
    await flushPromises()

    expect(wrapper.text()).toContain('41.902800')
    expect(wrapper.text()).toContain('12.496400')
    expect(wrapper.text()).toContain('7.5 m')
    expect(wrapper.text()).toContain('52.0 m')
    expect(wrapper.text()).toContain('4.0 m')
    expect(wrapper.text()).toContain('5.0 km/h')
    expect(wrapper.text()).toContain('Live')

    wrapper.unmount()
    await flushPromises()

    expect(geolocationMock.clearWatch).toHaveBeenCalledWith({ id: 'watch-1' })
  })

  it('shows the quick position without a badge until the live fix arrives', async () => {
    const watch = captureWatch()

    const wrapper = await mountSuspended(GpsPage, { route: '/gps' })
    await flushPromises()

    expect(geolocationMock.getCurrentPosition).toHaveBeenCalledWith(QUICK_POSITION_OPTIONS)
    expect(wrapper.text()).toContain('41.902800')
    expect(wrapper.text()).not.toContain('Waiting for a fix')
    expect(wrapper.text()).not.toContain('Live')
    expect(wrapper.text()).not.toContain('Unavailable')

    watch.callback?.(makePosition({ latitude: 45.4642, longitude: 9.19 }))
    await flushPromises()

    expect(wrapper.text()).toContain('45.464200')
    expect(wrapper.text()).toContain('Live')

    wrapper.unmount()
  })

  it('keeps the live fix when the quick position arrives later', async () => {
    const quick = deferred<ReturnType<typeof makePosition>>()
    geolocationMock.getCurrentPosition.mockReturnValue(quick.promise)
    const watch = captureWatch()

    const wrapper = await mountSuspended(GpsPage, { route: '/gps' })
    await flushPromises()

    watch.callback?.(makePosition({ latitude: 45.4642, longitude: 9.19 }))
    await flushPromises()
    quick.resolve(makePosition())
    await flushPromises()

    expect(geolocationMock.getCurrentPosition).toHaveBeenCalledWith(QUICK_POSITION_OPTIONS)
    expect(wrapper.text()).toContain('45.464200')
    expect(wrapper.text()).not.toContain('41.902800')
    expect(wrapper.text()).toContain('Live')

    wrapper.unmount()
  })

  it('keeps the skeleton when the quick position fails and shows the later live fix', async () => {
    geolocationMock.getCurrentPosition.mockRejectedValue({ code: 'OS-PLUG-GLOC-0010' })
    const watch = captureWatch()

    const wrapper = await mountSuspended(GpsPage, { route: '/gps' })
    await flushPromises()

    expect(geolocationMock.getCurrentPosition).toHaveBeenCalledWith(QUICK_POSITION_OPTIONS)
    expect(hasSkeleton(wrapper)).toBe(true)
    expect(wrapper.text()).not.toContain('Location request timed out')
    expect(wrapper.text()).not.toContain('Waiting for a fix')
    expect(wrapper.findAll('button').some(button => button.text().includes('Retry'))).toBe(false)

    watch.callback?.(makePosition())
    await flushPromises()

    expect(wrapper.text()).toContain('41.902800')
    expect(wrapper.text()).toContain('Live')

    wrapper.unmount()
  })

  it('skips requestPermissions on web and handles browser permission denial', async () => {
    platformSpy.mockReturnValue('web')
    let watchCallback: ((position: ReturnType<typeof makePosition> | null, error?: unknown) => void) | undefined
    geolocationMock.watchPosition.mockImplementation(async (_options: unknown, callback: NonNullable<typeof watchCallback>) => {
      watchCallback = callback
      return 'watch-web'
    })

    const wrapper = await mountSuspended(GpsPage, { route: '/gps' })
    await flushPromises()

    expect(geolocationMock.requestPermissions).not.toHaveBeenCalled()
    expect(geolocationMock.watchPosition).toHaveBeenCalledTimes(1)

    watchCallback?.(null, { code: 1 })
    await flushPromises()

    expect(wrapper.text()).toContain('Location permission denied')
    expect(geolocationMock.clearWatch).toHaveBeenCalledWith({ id: 'watch-web' })

    wrapper.unmount()
  })

  it('shows denied state and allows retrying when native permission is denied', async () => {
    geolocationMock.requestPermissions
      .mockResolvedValueOnce({ coarseLocation: 'denied', location: 'denied' })
      .mockResolvedValueOnce(geolocationGranted())

    const wrapper = await mountSuspended(GpsPage, { route: '/gps' })
    await flushPromises()

    expect(wrapper.text()).toContain('Location permission denied')
    expect(geolocationMock.watchPosition).not.toHaveBeenCalled()

    const retry = wrapper.findAll('button').find(button => button.text().includes('Retry'))
    expect(retry).toBeDefined()
    await retry?.trigger('click')
    await flushPromises()

    expect(geolocationMock.requestPermissions).toHaveBeenCalledTimes(2)
    expect(geolocationMock.watchPosition).toHaveBeenCalledTimes(1)

    wrapper.unmount()
  })

  it('shows disabled state when location services are off', async () => {
    geolocationMock.requestPermissions.mockRejectedValue({ code: 'OS-PLUG-GLOC-0007' })

    const wrapper = await mountSuspended(GpsPage, { route: '/gps' })
    await flushPromises()

    expect(wrapper.text()).toContain('Location services are off')
    expect(geolocationMock.watchPosition).not.toHaveBeenCalled()

    wrapper.unmount()
  })

  it('shows timeout error state when the watch fails', async () => {
    geolocationMock.watchPosition.mockRejectedValue({ code: 'OS-PLUG-GLOC-0010' })

    const wrapper = await mountSuspended(GpsPage, { route: '/gps' })
    await flushPromises()

    expect(wrapper.text()).toContain('Location request timed out')
    expect(wrapper.findAll('button').some(button => button.text().includes('Retry'))).toBe(true)

    wrapper.unmount()
  })

  it('expands the map card with the button and collapses it back', async () => {
    const wrapper = await mountSuspended(GpsPage, { route: '/gps' })
    await flushPromises()

    const card = () => wrapper.find('[role="region"][aria-label="Map preview"]')
    expect(card().classes()).toContain('h-44')

    const expand = wrapper.find('button[aria-label="Expand map"]')
    expect(expand.attributes('aria-expanded')).toBe('false')
    await expand.trigger('click')
    await flushPromises()

    expect(card().classes()).toContain('h-[60svh]')
    expect(card().classes()).not.toContain('h-44')
    const collapse = wrapper.find('button[aria-label="Collapse map"]')
    expect(collapse.attributes('aria-expanded')).toBe('true')

    await collapse.trigger('click')
    await flushPromises()

    expect(card().classes()).toContain('h-44')
    expect(card().classes()).not.toContain('h-[60svh]')
    expect(wrapper.find('button[aria-label="Expand map"]').attributes('aria-expanded')).toBe('false')

    wrapper.unmount()
  })
})
