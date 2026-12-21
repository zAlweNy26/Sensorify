import type { SensorResult } from '@danyalwe/capacitor-sensors'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import { flushPromises } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h } from 'vue'
import { useSensorStream } from '~/composables/useSensorStream'

const sensorsMock = vi.hoisted(() => ({
  addListener: vi.fn(),
  getAvailableSensors: vi.fn(),
  init: vi.fn(),
  requestPermissions: vi.fn(),
  start: vi.fn(),
  stop: vi.fn(),
}))

vi.mock('@danyalwe/capacitor-sensors', () => ({ Sensors: sensorsMock }))

const remove = vi.fn(async () => {})
let emit: ((data: SensorResult) => void) | undefined

const Harness = defineComponent({
  props: { preview: Boolean },
  setup(props) {
    const { status, error, values, samples, togglePause } = useSensorStream({
      type: 'ACCELEROMETER',
      key: 'accelerometer',
      preview: props.preview,
    })

    return () => h('div', [
      h('span', { 'data-testid': 'status' }, status.value),
      h('span', { 'data-testid': 'error' }, error.value ?? ''),
      h('span', { 'data-testid': 'values' }, values.value.join(',')),
      h('span', { 'data-testid': 'samples' }, samples.value.length),
      h('span', { 'data-testid': 'first' }, samples.value[0]?.t),
      h('button', { type: 'button', onClick: togglePause }, 'Pause'),
    ])
  },
})

function useFakeTimers() {
  vi.useFakeTimers({
    toFake: [
      'setTimeout',
      'clearTimeout',
      'setInterval',
      'clearInterval',
      'Date',
    ],
  })
}

async function mountHarness(props: { preview?: boolean } = {}) {
  const wrapper = await mountSuspended(Harness, { props })
  await flushPromises()
  return {
    wrapper,
    text: (id: string) => wrapper.get(`[data-testid="${id}"]`).text(),
  }
}

function deferred<T>() {
  let resolve!: (value: T) => void
  let reject!: (cause: unknown) => void
  const promise = new Promise<T>((onResolve, onReject) => {
    resolve = onResolve
    reject = onReject
  })
  return { promise, resolve, reject }
}

beforeEach(() => {
  vi.clearAllMocks()
  emit = undefined
  sensorsMock.getAvailableSensors.mockResolvedValue({
    sensors: ['ACCELEROMETER'],
  })
  sensorsMock.init.mockResolvedValue({
    type: 'ACCELEROMETER',
    infos: { name: 'Accelerometer' },
  })
  sensorsMock.requestPermissions.mockResolvedValue({ sensors: 'granted' })
  sensorsMock.addListener.mockImplementation(async (_type: string, callback: (data: SensorResult) => void) => {
    emit = callback
    return { remove }
  })
  sensorsMock.start.mockResolvedValue(undefined)
  sensorsMock.stop.mockResolvedValue(undefined)
})

afterEach(() => {
  vi.useRealTimers()
})

describe('sensor stream', () => {
  it('shows readings, and holds them while paused', async () => {
    useFakeTimers()
    const { wrapper, text } = await mountHarness()

    // Nothing read yet, so resuming goes back to waiting.
    await wrapper.get('button').trigger('click')
    expect(text('status')).toBe('paused')
    await wrapper.get('button').trigger('click')
    expect(text('status')).toBe('waiting')

    emit!({
      values: [1, 2, 3],
    })
    await vi.waitFor(() => expect(text('status')).toBe('live'))
    expect(text('values')).toBe('1,2,3')

    await wrapper.get('button').trigger('click')
    emit!({
      values: [4, 5, 6],
    })
    await vi.advanceTimersByTimeAsync(250)
    expect(text('status')).toBe('paused')
    expect(text('values')).toBe('1,2,3')

    await wrapper.get('button').trigger('click')
    expect(text('status')).toBe('live')

    wrapper.unmount()
    await flushPromises()
    expect(remove).toHaveBeenCalled()
    expect(sensorsMock.stop).toHaveBeenCalledWith({ type: 'ACCELEROMETER' })
  })

  it('is unavailable when the sensor does not start', async () => {
    sensorsMock.init.mockResolvedValue(undefined)
    const { wrapper, text } = await mountHarness()

    expect(text('status')).toBe('unavailable')
    expect(sensorsMock.addListener).not.toHaveBeenCalled()
    wrapper.unmount()
  })

  it('shows the error when the plugin fails', async () => {
    sensorsMock.getAvailableSensors.mockRejectedValue(new Error('Plugin crashed'))
    const { wrapper, text } = await mountHarness()

    expect(text('status')).toBe('error')
    expect(text('error')).toContain('Plugin crashed')
    wrapper.unmount()
  })

  it('keeps only the latest 6000 readings', async () => {
    useFakeTimers()
    const { wrapper, text } = await mountHarness({ preview: true })
    const firstReading = Number(text('first'))

    // One demo reading lands every 100 ms at the balanced rate.
    await vi.advanceTimersByTimeAsync(600_000)
    expect(text('samples')).toBe('6000')
    expect(Number(text('first'))).toBeGreaterThan(firstReading)
    wrapper.unmount()
  })

  it('keeps waiting when an available sensor has not emitted yet', async () => {
    useFakeTimers()
    const { wrapper, text } = await mountHarness()

    expect(text('status')).toBe('waiting')
    await vi.advanceTimersByTimeAsync(5000)
    expect(text('status')).toBe('waiting')
    wrapper.unmount()
  })

  it.each([
    'getAvailableSensors',
    'init',
    'addListener',
    'start',
  ] as const)('drops a start that %s finishes after unmount', async (step) => {
    const pending = deferred<unknown>()
    const original = sensorsMock[step].getMockImplementation()
    sensorsMock[step].mockImplementation(async (...args: unknown[]) => {
      const result: unknown = await original?.(...args)
      await pending.promise
      return result
    })
    const { wrapper } = await mountHarness()

    wrapper.unmount()
    pending.resolve(undefined)
    await flushPromises()

    expect(emit === undefined || remove.mock.calls.length > 0).toBe(true)
    // A later step never runs for the dropped start.
    if (step !== 'start')
      expect(sensorsMock.start).not.toHaveBeenCalled()
  })

  it('ignores a failure that arrives after unmount', async () => {
    const pending = deferred<never>()
    sensorsMock.getAvailableSensors.mockReturnValue(pending.promise)
    const { wrapper } = await mountHarness()

    wrapper.unmount()
    pending.reject(new Error('Too late'))
    await flushPromises()

    expect(sensorsMock.init).not.toHaveBeenCalled()
  })
})
