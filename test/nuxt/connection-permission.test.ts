import { mountSuspended } from '@nuxt/test-utils/runtime'
import { flushPromises } from '@vue/test-utils'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h } from 'vue'
import { useConnection } from '~/composables/useConnection'

const connectionMock = vi.hoisted(() => ({
  addListener: vi.fn(),
  getInfos: vi.fn(),
  removeAllListeners: vi.fn(),
  requestPermissions: vi.fn(),
  start: vi.fn(),
  stop: vi.fn(),
}))

const geolocationMock = vi.hoisted(() => ({
  checkPermissions: vi.fn(),
}))

vi.mock('@danyalwe/capacitor-connection', () => ({ Connection: connectionMock }))
vi.mock('@capacitor/geolocation', () => ({ Geolocation: geolocationMock }))

// Android rejects the request because the app manifest removes READ_PHONE_STATE.
const MISSING_PHONE_STATE = new Error('Missing the following permissions in AndroidManifest.xml:\nandroid.permission.READ_PHONE_STATE\n')

const Probe = defineComponent({
  setup() {
    const { permissionDenied, status } = useConnection({ askPermission: true })
    return () => h('div', `${status.value}:${permissionDenied.value}`)
  },
})

async function mountProbe() {
  const wrapper = await mountSuspended(Probe)
  await flushPromises()
  return wrapper
}

beforeEach(() => {
  vi.clearAllMocks()
  connectionMock.addListener.mockResolvedValue({
    remove: vi.fn(async () => {}),
  })
  connectionMock.getInfos.mockResolvedValue({ sims: [] })
  connectionMock.start.mockResolvedValue(undefined)
  connectionMock.stop.mockResolvedValue(undefined)
})

describe('connection permission', () => {
  it('uses the plugin answer when the request succeeds', async () => {
    connectionMock.requestPermissions.mockResolvedValue({ connection: 'denied' })

    const wrapper = await mountProbe()

    expect(wrapper.text()).toBe('ready:true')
    expect(geolocationMock.checkPermissions).not.toHaveBeenCalled()
    wrapper.unmount()
  })

  it('falls back to the location permission when the request is rejected', async () => {
    connectionMock.requestPermissions.mockRejectedValue(MISSING_PHONE_STATE)
    geolocationMock.checkPermissions.mockResolvedValue({ location: 'denied', coarseLocation: 'denied' })

    const wrapper = await mountProbe()

    expect(wrapper.text()).toBe('ready:true')
    wrapper.unmount()
  })

  it('still reads the connection when location is granted', async () => {
    connectionMock.requestPermissions.mockRejectedValue(MISSING_PHONE_STATE)
    geolocationMock.checkPermissions.mockResolvedValue({ location: 'granted', coarseLocation: 'granted' })

    const wrapper = await mountProbe()

    expect(wrapper.text()).toBe('ready:false')
    expect(connectionMock.getInfos).toHaveBeenCalled()
    wrapper.unmount()
  })

  it('does not report a denial when no permission can be read', async () => {
    connectionMock.requestPermissions.mockRejectedValue(MISSING_PHONE_STATE)
    geolocationMock.checkPermissions.mockRejectedValue(new Error('Location services are not enabled'))

    const wrapper = await mountProbe()

    expect(wrapper.text()).toBe('ready:false')
    wrapper.unmount()
  })
})
