import type { PluginListenerHandle } from '@capacitor/core'
import type { SensorInfos, SensorResult, SensorType } from '@danyalwe/capacitor-sensors'
import { Sensors } from '@danyalwe/capacitor-sensors'
import { useIntervalFn, useTimeoutFn } from '@vueuse/core'

export type SensorStreamStatus = 'idle' | 'waiting' | 'live' | 'paused' | 'unavailable' | 'denied' | 'error'

const MAX_POINTS = 6000
const WATCHDOG_MS = 5000

export interface SensorStreamOptions {
  type: SensorType
  key: string
  /** Shows sample data, for sensors the device lacks. */
  preview?: boolean
}

export function useSensorStream({ type, key, preview = false }: SensorStreamOptions) {
  const { t } = useI18n()
  const { samplingRate, demo: demoEnabled } = usePreferences()
  const status = ref<SensorStreamStatus>('idle')
  const error = ref<string | null>(null)
  const values = ref<number[]>([])
  const samples = shallowRef<SensorSample[]>([])
  const infos = ref<SensorInfos>()
  const paused = ref(false)
  const demo = ref(false)

  let listener: PluginListenerHandle | undefined
  let pending: SensorResult | null = null
  let demoStart = 0
  let session = 0

  const { pause: stopFlushing, resume: startFlushing } = useIntervalFn(
    flush,
    () => SAMPLING_RATE_INTERVALS[samplingRate.value],
    { immediate: false },
  )

  const { start: startWatchdog, stop: stopWatchdog } = useTimeoutFn(() => {
    if (status.value === 'waiting' && samples.value.length === 0)
      status.value = 'unavailable'
  }, WATCHDOG_MS, { immediate: false })

  function commit(result: SensorResult) {
    if (paused.value)
      return

    values.value = result.values
    // Appended in place, so a flush does not copy up to MAX_POINTS samples; triggerRef tells the readers.
    const buffer = samples.value
    buffer.push({
      t: Date.now(),
      values: result.values,
    })
    if (buffer.length > MAX_POINTS)
      buffer.shift()
    triggerRef(samples)
    status.value = 'live'
  }

  function flush() {
    const result = demo.value
      ? {
          values: demoSensorValues(key, (Date.now() - demoStart) / 1000),
        }
      : pending
    pending = null
    if (result)
      commit(result)
  }

  function startDemo() {
    demo.value = true
    infos.value = demoSensorInfos(key, t('demo.vendor'))
    demoStart = Date.now()
    flush()
    startFlushing()
  }

  /** Resolves false when the sensor cannot run; the status then says why. */
  async function initSensor(isCurrent: () => boolean): Promise<boolean> {
    const { sensors } = await Sensors.getAvailableSensors()
    if (!isCurrent())
      return false
    if (!sensors.includes(type)) {
      status.value = 'unavailable'
      return false
    }

    const initialized = await Sensors.init({ type })
    if (!isCurrent())
      return false
    if (!initialized) {
      status.value = 'unavailable'
      return false
    }

    infos.value = initialized.infos

    // Permission APIs are not available everywhere; the listener reports real failures.
    const permission = await Sensors.requestPermissions({ type }).catch(() => null)
    if (!isCurrent())
      return false
    if (permission?.sensors === 'denied') {
      status.value = 'denied'
      return false
    }

    return true
  }

  async function startSensor(isCurrent: () => boolean) {
    if (!await initSensor(isCurrent))
      return

    const handle = await Sensors.addListener(type, (data) => {
      pending = data
    })
    if (!isCurrent()) {
      await handle.remove().catch(() => {})
      return
    }

    listener = handle
    await Sensors.start({ type })
    if (!isCurrent())
      return

    startFlushing()
    startWatchdog()
  }

  async function start() {
    const current = ++session
    const isCurrent = () => current === session

    status.value = 'waiting'
    error.value = null

    if (preview || demoEnabled.value) {
      startDemo()
      return
    }

    try {
      await startSensor(isCurrent)
    }
    catch (cause) {
      if (!isCurrent())
        return
      error.value = toErrorMessage(cause)
      status.value = 'error'
    }
  }

  async function stop() {
    session += 1
    stopFlushing()
    stopWatchdog()
    pending = null

    const handle = listener
    listener = undefined
    if (demo.value)
      return

    // Teardown failures leave nothing to recover.
    await handle?.remove().catch(() => {})
    await Sensors.stop({ type }).catch(() => {})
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
