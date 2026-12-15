import type { PluginListenerHandle } from '@capacitor/core'
import type { SensorInfos, SensorResult, SensorType } from '@danyalwe/capacitor-sensors'
import { Sensors } from '@danyalwe/capacitor-sensors'
import { SAMPLING_RATE_INTERVALS } from '~/utils/settings'

export type SensorStreamStatus = 'idle' | 'waiting' | 'live' | 'paused' | 'unavailable' | 'denied' | 'error'

const MAX_POINTS = 6000

export function useSensorStream(type: SensorType, key: string) {
  const { samplingRate, demoMode } = usePreferences()
  const status = ref<SensorStreamStatus>('idle')
  const error = ref<string | null>(null)
  const values = ref<number[]>([])
  const samples = shallowRef<SensorSample[]>([])
  const infos = ref<SensorInfos>()
  const paused = ref(false)
  const demo = ref(false)

  let listener: PluginListenerHandle | undefined
  let timer: ReturnType<typeof setInterval> | undefined
  let watchdog: ReturnType<typeof setTimeout> | undefined
  let pending: SensorResult | null = null
  let demoStart = 0
  let active = false

  function flushMs() {
    return SAMPLING_RATE_INTERVALS[samplingRate.value]
  }

  function commit(result: SensorResult) {
    if (!active || paused.value)
      return

    values.value = result.values
    const next = samples.value.length >= MAX_POINTS
      ? samples.value.slice(samples.value.length - MAX_POINTS + 1)
      : samples.value.slice()
    next.push({
      t: Date.now(),
      values: result.values,
    })
    samples.value = next

    if (status.value !== 'paused')
      status.value = 'live'
  }

  function flushTimer() {
    if (timer)
      clearInterval(timer)

    timer = setInterval(() => {
      if (pending) {
        const result = pending
        pending = null
        commit(result)
      }
    }, flushMs())
  }

  function startDemo() {
    demo.value = true
    infos.value = demoSensorInfos(key)
    demoStart = Date.now()
    status.value = 'live'
    values.value = demoSensorValues(key, 0)
    samples.value = [
      { t: demoStart, values: values.value },
    ]
    timer = setInterval(() => {
      commit({
        values: demoSensorValues(key, (Date.now() - demoStart) / 1000),
      })
    }, flushMs())
  }

  async function start() {
    if (active)
      return

    active = true
    status.value = 'waiting'
    error.value = null

    if (demoMode.value || isDemoMode()) {
      startDemo()
      return
    }

    try {
      const { sensors } = await Sensors.getAvailableSensors()
      if (!sensors.includes(type)) {
        status.value = 'unavailable'
        return
      }

      const initialized = await Sensors.init({ type })
      if (!initialized) {
        status.value = 'unavailable'
        return
      }

      infos.value = initialized.infos

      try {
        const permission = await Sensors.requestPermissions({ type })
        if (permission.sensors === 'denied') {
          status.value = 'denied'
          return
        }
      }
      catch {
        // Permission APIs are not available everywhere; the listener reports real failures.
      }

      listener = await Sensors.addListener(type, (data) => {
        pending = data
      })
      await Sensors.start({ type })
      flushTimer()
      watchdog = setTimeout(() => {
        if (active && status.value === 'waiting' && samples.value.length === 0)
          status.value = 'unavailable'
      }, 5000)
    }
    catch (cause) {
      error.value = cause instanceof Error
        ? cause.message
        : String(cause)
      status.value = 'error'
    }
  }

  async function stop() {
    active = false

    if (timer) {
      clearInterval(timer)
      timer = undefined
    }

    if (watchdog) {
      clearTimeout(watchdog)
      watchdog = undefined
    }

    pending = null

    try {
      await listener?.remove()
    }
    catch {
      // Ignore teardown failures.
    }

    listener = undefined

    if (!demo.value) {
      try {
        await Sensors.stop({ type })
        await Sensors.removeAllListeners()
      }
      catch {
        // Ignore teardown failures.
      }
    }
  }

  async function retry() {
    await stop()
    values.value = []
    samples.value = []
    paused.value = false
    await start()
  }

  function togglePause() {
    if (paused.value) {
      paused.value = false
      status.value = values.value.length > 0
        ? 'live'
        : 'waiting'
    }
    else {
      paused.value = true
      status.value = 'paused'
    }
  }

  onMounted(start)
  onBeforeUnmount(stop)

  return {
    status,
    error,
    values,
    samples,
    infos,
    paused,
    demo,
    retry,
    togglePause,
  }
}
