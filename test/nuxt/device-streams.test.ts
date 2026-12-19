import { mountSuspended } from '@nuxt/test-utils/runtime'
import { flushPromises } from '@vue/test-utils'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { defineComponent } from 'vue'
import { usePreferences } from '#imports'
import { useSensorStream } from '~/composables/useSensorStream'
import BatteryPage from '~/pages/battery.vue'
import ConnectionPage from '~/pages/connection.vue'
import HomePage from '~/pages/index.vue'
import MissingSensorPage from '~/pages/missing/[id].vue'
import MissingPage from '~/pages/missing/index.vue'
import SensorPage from '~/pages/sensor/[id].vue'
import SoundPage from '~/pages/sound.vue'

const mocks = vi.hoisted(() => {
  const plugin = () => ({
    addListener: vi.fn(),
    checkPermissions: vi.fn(),
    getAvailableSensors: vi.fn(),
    getInfos: vi.fn(),
    init: vi.fn(),
    removeAllListeners: vi.fn(),
    requestPermissions: vi.fn(),
    start: vi.fn(),
    stop: vi.fn(),
  })
  return {
    battery: plugin(),
    camera: plugin(),
    connection: plugin(),
    sensors: plugin(),
    sound: plugin(),
    system: plugin(),
  }
})

vi.mock('@danyalwe/capacitor-battery', () => ({ Battery: mocks.battery }))
vi.mock('@danyalwe/capacitor-camera', () => ({ CameraInfo: mocks.camera }))
vi.mock('@danyalwe/capacitor-connection', () => ({ Connection: mocks.connection }))
vi.mock('@danyalwe/capacitor-sensors', () => ({ Sensors: mocks.sensors }))
vi.mock('@danyalwe/capacitor-sound', () => ({ Sound: mocks.sound }))
vi.mock('@danyalwe/capacitor-systeminfo', () => ({ SystemInfo: mocks.system }))

const removeHandle = vi.fn(async () => {})

function deferred<T>() {
  let resolve: (value: T) => void = () => {}
  const promise = new Promise<T>((done) => {
    resolve = done
  })
  return { promise, resolve }
}

beforeEach(() => {
  vi.clearAllMocks()
  for (const plugin of Object.values(mocks)) {
    plugin.addListener.mockResolvedValue({ remove: removeHandle })
    plugin.removeAllListeners.mockResolvedValue(undefined)
    plugin.start.mockResolvedValue(undefined)
    plugin.stop.mockResolvedValue(undefined)
  }
  mocks.battery.getInfos.mockResolvedValue({ hasBattery: true })
  mocks.camera.getInfos.mockResolvedValue({ cameras: [] })
  mocks.connection.getInfos.mockResolvedValue({ sims: [] })
  mocks.connection.requestPermissions.mockResolvedValue({ connection: 'granted' })
  mocks.system.getInfos.mockResolvedValue({ features: [], locales: [] })
  mocks.sensors.getAvailableSensors.mockResolvedValue({
    sensors: ['ACCELEROMETER'],
  })
  mocks.sensors.init.mockResolvedValue({ infos: {} })
  mocks.sensors.requestPermissions.mockResolvedValue({ sensors: 'granted' })
  mocks.sound.checkPermissions.mockResolvedValue({ microphone: 'granted' })
  vi.stubGlobal('navigator', Object.assign(Object.create(navigator), {
    mediaDevices: {
      getUserMedia: vi.fn(),
    },
  }))
})

describe('leaving while a page is still loading', () => {
  it('does not start the battery stream', async () => {
    const infos = deferred<{ hasBattery: boolean }>()
    mocks.battery.getInfos.mockReturnValue(infos.promise)

    const wrapper = await mountSuspended(BatteryPage)
    wrapper.unmount()
    infos.resolve({ hasBattery: true })
    await flushPromises()

    expect(mocks.battery.addListener).not.toHaveBeenCalled()
    expect(mocks.battery.start).not.toHaveBeenCalled()
  })

  it('removes a battery listener that registers late', async () => {
    const handle = deferred<{ remove: typeof removeHandle }>()
    mocks.battery.addListener.mockReturnValue(handle.promise)

    const wrapper = await mountSuspended(BatteryPage)
    await flushPromises()
    wrapper.unmount()
    handle.resolve({ remove: removeHandle })
    await flushPromises()

    expect(removeHandle).toHaveBeenCalledTimes(1)
    expect(mocks.battery.start).not.toHaveBeenCalled()
  })

  it('does not start the sensor stream', async () => {
    const permission = deferred<{ sensors: string }>()
    mocks.sensors.requestPermissions.mockReturnValue(permission.promise)

    const wrapper = await mountSuspended(defineComponent({
      setup() {
        useSensorStream({ type: 'ACCELEROMETER', key: 'accelerometer' })
        return () => null
      },
    }))
    await flushPromises()
    wrapper.unmount()
    permission.resolve({ sensors: 'granted' })
    await flushPromises()

    expect(mocks.sensors.addListener).not.toHaveBeenCalled()
    expect(mocks.sensors.start).not.toHaveBeenCalled()
  })

  it('does not turn the microphone on', async () => {
    const permission = deferred<{ microphone: string }>()
    mocks.sound.checkPermissions.mockReturnValue(permission.promise)

    const wrapper = await mountSuspended(SoundPage)
    await flushPromises()
    wrapper.unmount()
    permission.resolve({ microphone: 'granted' })
    await flushPromises()

    expect(mocks.sound.checkPermissions).toHaveBeenCalled()
    expect(mocks.sound.start).not.toHaveBeenCalled()
  })

  it('turns the microphone off again when it finishes starting late', async () => {
    const started = deferred<void>()
    mocks.sound.start.mockReturnValue(started.promise)

    const wrapper = await mountSuspended(SoundPage)
    await flushPromises()
    wrapper.unmount()
    await flushPromises()
    mocks.sound.stop.mockClear()
    started.resolve()
    await flushPromises()

    expect(mocks.sound.stop).toHaveBeenCalledTimes(1)
  })

  it('does not stop the sound page that was opened again meanwhile', async () => {
    const started = deferred<void>()
    mocks.sound.start.mockReturnValueOnce(started.promise)

    const first = await mountSuspended(SoundPage)
    await flushPromises()
    first.unmount()
    await flushPromises()
    const second = await mountSuspended(SoundPage)
    await flushPromises()
    mocks.sound.stop.mockClear()
    started.resolve()
    await flushPromises()

    expect(mocks.sound.stop).not.toHaveBeenCalled()
    second.unmount()
  })
})

describe('sound sampling rate', () => {
  it('restarts the microphone at the interval of the chosen sampling rate', async () => {
    const { samplingRate } = usePreferences()
    const wrapper = await mountSuspended(SoundPage)
    await flushPromises()
    expect(mocks.sound.start).toHaveBeenLastCalledWith({ interval: 250 })

    samplingRate.value = 'fast'
    await flushPromises()
    expect(mocks.sound.stop).toHaveBeenCalled()
    expect(mocks.sound.start).toHaveBeenLastCalledWith({ interval: 100 })

    samplingRate.value = 'saver'
    await flushPromises()
    expect(mocks.sound.start).toHaveBeenLastCalledWith({ interval: 1000 })

    wrapper.unmount()
    samplingRate.value = 'balanced'
  })
})

describe('sound failures', () => {
  it('explains a refused permission', async () => {
    mocks.sound.checkPermissions.mockResolvedValue({ microphone: 'prompt' })
    mocks.sound.requestPermissions.mockResolvedValue({ microphone: 'denied' })

    const wrapper = await mountSuspended(SoundPage)
    await flushPromises()

    expect(wrapper.text()).toContain('Permission denied')
    expect(mocks.sound.start).not.toHaveBeenCalled()
    wrapper.unmount()
  })

  it.each([
    ['Microphone permission was not allowed', 'Permission denied'],
    ['Recorder not available', 'This device or browser does not provide microphone access.'],
    ['Recorder crashed', 'Recorder crashed'],
  ])('explains the start failure "%s"', async (message, text) => {
    mocks.sound.start.mockRejectedValue(new Error(message))

    const wrapper = await mountSuspended(SoundPage)
    await flushPromises()

    expect(wrapper.text()).toContain(text)
    wrapper.unmount()
  })

  it('explains a browser without a microphone', async () => {
    vi.stubGlobal('navigator', Object.assign(Object.create(navigator), { mediaDevices: undefined }))

    const wrapper = await mountSuspended(SoundPage)
    await flushPromises()

    expect(wrapper.text()).toContain('This device or browser does not provide microphone access.')
    expect(mocks.sound.checkPermissions).not.toHaveBeenCalled()
    wrapper.unmount()
  })
})

describe('home and a detail page sharing a plugin', () => {
  it('stops the stream only when the last page leaves', async () => {
    const home = await mountSuspended(HomePage, { route: '/' })
    await flushPromises()
    const battery = await mountSuspended(BatteryPage)
    await flushPromises()

    home.unmount()
    await flushPromises()
    expect(mocks.battery.stop).not.toHaveBeenCalled()
    expect(mocks.system.stop).toHaveBeenCalledTimes(1)

    battery.unmount()
    await flushPromises()
    expect(mocks.battery.stop).toHaveBeenCalledTimes(1)
  })

  it('asks for the connection permission on the connection page only', async () => {
    const home = await mountSuspended(HomePage, { route: '/' })
    await flushPromises()
    expect(mocks.connection.getInfos).toHaveBeenCalled()
    expect(mocks.connection.requestPermissions).not.toHaveBeenCalled()
    home.unmount()

    const connection = await mountSuspended(ConnectionPage)
    await flushPromises()
    expect(mocks.connection.requestPermissions).toHaveBeenCalledTimes(1)
    connection.unmount()
  })

  it('keeps the other home tiles working when one plugin fails', async () => {
    mocks.battery.start.mockRejectedValue(new Error('no battery'))

    const home = await mountSuspended(HomePage, { route: '/' })
    await flushPromises()

    expect(mocks.connection.start).toHaveBeenCalled()
    expect(mocks.system.start).toHaveBeenCalled()
    home.unmount()
  })
})

describe('sensors the device lacks', () => {
  it('are listed as previews', async () => {
    const wrapper = await mountSuspended(MissingPage, { route: '/missing' })
    await flushPromises()

    expect(wrapper.text()).toContain('Preview')
    expect(wrapper.find('a[href="/missing/gyroscope"]').exists()).toBe(true)
    expect(wrapper.find('a[href="/missing/accelerometer"]').exists()).toBe(false)
    wrapper.unmount()
  })

  it('open with sample data', async () => {
    const wrapper = await mountSuspended(MissingSensorPage, { route: '/missing/gyroscope' })
    await flushPromises()

    expect(wrapper.text()).toContain('Preview')
    expect(wrapper.text()).toContain('Live')
    expect(mocks.sensors.init).not.toHaveBeenCalled()
    wrapper.unmount()
  })

  it('are unavailable, not sample data, at the real sensor address', async () => {
    const wrapper = await mountSuspended(SensorPage, { route: '/sensor/gyroscope' })
    await flushPromises()

    expect(wrapper.text()).toContain('Unavailable')
    expect(wrapper.text()).not.toContain('Preview')
    wrapper.unmount()
  })

  it('do not turn a reported sensor into a preview', async () => {
    const wrapper = await mountSuspended(SensorPage, { route: '/sensor/accelerometer' })
    await flushPromises()

    expect(wrapper.text()).not.toContain('Preview')
    expect(mocks.sensors.start).toHaveBeenCalledWith({ type: 'ACCELEROMETER' })
    wrapper.unmount()
  })
})
