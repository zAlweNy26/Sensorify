import { mountSuspended } from '@nuxt/test-utils/runtime'
import { flushPromises } from '@vue/test-utils'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h } from 'vue'
import { useSensorStream } from '~/composables/useSensorStream'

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

function createHarness() {
  return defineComponent({
    setup() {
      const { status, retry } = useSensorStream({ type: 'ACCELEROMETER', key: 'accelerometer' })

      return () => h('div', [
        h('span', { 'data-testid': 'status' }, status.value),
        h('button', { type: 'button', onClick: retry }, 'Retry'),
      ])
    },
  })
}

describe('sensor permissions', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    sensorsMock.getAvailableSensors.mockResolvedValue({
      sensors: ['ACCELEROMETER'],
    })
    sensorsMock.init.mockResolvedValue({
      type: 'ACCELEROMETER',
      delay: 'NORMAL',
      infos: {
        name: 'Accelerometer',
        vendor: 'Test',
        version: 1,
        type: 1,
        maxRange: 39.2,
        resolution: 0.01,
        power: 0.5,
        minDelay: 5000,
        maxDelay: 200000,
      },
    })
    sensorsMock.requestPermissions.mockResolvedValue({ sensors: 'granted' })
    sensorsMock.addListener.mockResolvedValue({
      remove: vi.fn(async () => {}),
    })
    sensorsMock.start.mockResolvedValue(undefined)
    sensorsMock.stop.mockResolvedValue(undefined)
    sensorsMock.removeAllListeners.mockResolvedValue(undefined)
  })

  it('requests permission only for the active sensor type', async () => {
    const wrapper = await mountSuspended(createHarness())
    await flushPromises()

    expect(sensorsMock.requestPermissions).toHaveBeenCalledWith({ type: 'ACCELEROMETER' })
    expect(sensorsMock.start).toHaveBeenCalledWith({ type: 'ACCELEROMETER' })
    expect(wrapper.get('[data-testid="status"]').text()).toBe('waiting')

    wrapper.unmount()
  })

  it('shows denied status and retries with the same sensor type', async () => {
    sensorsMock.requestPermissions
      .mockResolvedValueOnce({ sensors: 'denied' })
      .mockResolvedValueOnce({ sensors: 'granted' })

    const wrapper = await mountSuspended(createHarness())
    await flushPromises()

    expect(wrapper.get('[data-testid="status"]').text()).toBe('denied')
    expect(sensorsMock.start).not.toHaveBeenCalled()

    await wrapper.get('button').trigger('click')
    await flushPromises()

    expect(sensorsMock.requestPermissions).toHaveBeenCalledTimes(2)
    expect(sensorsMock.requestPermissions).toHaveBeenLastCalledWith({ type: 'ACCELEROMETER' })
    expect(sensorsMock.start).toHaveBeenCalledWith({ type: 'ACCELEROMETER' })

    wrapper.unmount()
  })
})
