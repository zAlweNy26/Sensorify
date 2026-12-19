import type { PermissionStatus, Position, PositionOptions } from '@capacitor/geolocation'
import type { LocationErrorKind } from '~/utils/location'
import { Geolocation } from '@capacitor/geolocation'
import { useIntervalFn } from '@vueuse/core'

export type LocationStatus
  = | 'loading'
    | 'prompt'
    | 'denied'
    | 'disabled'
    | 'waiting'
    | 'ready'
    | 'error'

export interface UseLocationOptions {
  watch?: boolean
}

const POSITION_OPTIONS: PositionOptions = {
  enableHighAccuracy: true,
  timeout: 10000,
  maximumAge: 0,
}

// A cached or Wi-Fi/cell position, shown until the precise watch delivers.
const QUICK_POSITION_OPTIONS: PositionOptions = {
  enableHighAccuracy: false,
  timeout: 3000,
  maximumAge: 300000,
}

function isGranted(permission: PermissionStatus | null | undefined): boolean {
  return permission?.location === 'granted' || permission?.coarseLocation === 'granted'
}

export function useLocation(options: UseLocationOptions = {}) {
  const watch = options.watch ?? false
  const { demo } = usePreferences()

  const status = ref<LocationStatus>('loading')
  const permissionDenied = ref(false)
  const errorKind = ref<LocationErrorKind | null>(null)
  const position = ref<Position | null>(null)
  const now = ref(Date.now())

  let watchId: string | null = null
  let demoStart = 0
  let session = 0
  let unmounted = false

  function tick() {
    now.value = Date.now()
    if (demo.value)
      position.value = demoLocationPosition((now.value - demoStart) / 1000)
  }

  const { pause: stopTicking, resume: startTicking } = useIntervalFn(tick, 1000, { immediate: false })

  async function releaseWatch() {
    const id = watchId
    watchId = null
    if (id === null || id === '')
      return

    try {
      await Geolocation.clearWatch({ id })
    }
    catch {
      // The native watch may already be gone.
    }
  }

  async function stop() {
    session += 1
    stopTicking()
    await releaseWatch()
  }

  function applyError(error: unknown) {
    const kind = classifyLocationError(error)
    errorKind.value = kind
    permissionDenied.value = kind === 'denied'
    status.value = kind === 'denied'
      ? 'denied'
      : kind === 'services-disabled'
        ? 'disabled'
        : 'error'
  }

  async function showQuickPosition(isCurrent: () => boolean) {
    try {
      const quick = await Geolocation.getCurrentPosition(QUICK_POSITION_OPTIONS)
      if (!isCurrent() || status.value !== 'waiting')
        return

      position.value = quick
      now.value = Date.now()
    }
    catch {
      // The watch reports location errors.
    }
  }

  function startDemo() {
    demoStart = Date.now()
    tick()
    status.value = 'ready'
    if (watch)
      startTicking()
  }

  /** Resolves true when a one-off read may go ahead without asking; otherwise the status says why. */
  async function hasPermission(isCurrent: () => boolean): Promise<boolean> {
    let permission: PermissionStatus | null = null
    try {
      permission = await Geolocation.checkPermissions()
    }
    catch (error) {
      if (!isCurrent())
        return false

      const kind = classifyLocationError(error)
      if (kind === 'denied' || kind === 'services-disabled') {
        applyError(error)
        return false
      }

      status.value = 'prompt'
      return false
    }

    if (!isCurrent())
      return false

    if (!isGranted(permission)) {
      const denied = permission?.location === 'denied' || permission?.coarseLocation === 'denied'
      permissionDenied.value = denied
      errorKind.value = denied ? 'denied' : null
      status.value = denied ? 'denied' : 'prompt'
      return false
    }

    return true
  }

  async function startOnce(isCurrent: () => boolean) {
    status.value = 'loading'
    if (!await hasPermission(isCurrent))
      return

    try {
      const currentPosition = await Geolocation.getCurrentPosition(POSITION_OPTIONS)
      if (!isCurrent())
        return

      position.value = currentPosition
      now.value = Date.now()
      status.value = 'ready'
    }
    catch (error) {
      if (!isCurrent())
        return
      applyError(error)
    }
  }

  /** Resolves true when the watch may start; the web asks on its first read instead. */
  async function requestWatchPermission(isCurrent: () => boolean): Promise<boolean> {
    if (getAppPlatform() === 'web')
      return true

    try {
      const permission = await Geolocation.requestPermissions({
        permissions: ['location'],
      })
      if (!isCurrent())
        return false

      if (!isGranted(permission)) {
        permissionDenied.value = true
        errorKind.value = 'denied'
        status.value = 'denied'
        return false
      }
      return true
    }
    catch (error) {
      if (isCurrent())
        applyError(error)
      return false
    }
  }

  async function startWatch(isCurrent: () => boolean) {
    status.value = 'loading'
    if (!await requestWatchPermission(isCurrent))
      return

    status.value = 'waiting'
    startTicking()
    void showQuickPosition(isCurrent)

    let failed = false
    try {
      const id = await Geolocation.watchPosition(POSITION_OPTIONS, (next, error) => {
        if (!isCurrent())
          return

        if (error != null) {
          failed = true
          stopTicking()
          applyError(error)
          void releaseWatch()
          return
        }

        if (next)
          applyPosition(next)
      })

      if (!isCurrent() || failed) {
        try {
          await Geolocation.clearWatch({ id })
        }
        catch {
          // The native watch may already be gone.
        }
        return
      }

      watchId = id
    }
    catch (error) {
      if (!isCurrent())
        return
      stopTicking()
      applyError(error)
    }
  }

  function applyPosition(next: Position) {
    position.value = next
    now.value = Date.now()
    errorKind.value = null
    permissionDenied.value = false
    status.value = 'ready'
  }

  async function start() {
    await stop()
    if (unmounted)
      return

    const current = ++session
    const isCurrent = () => !unmounted && current === session

    errorKind.value = null
    permissionDenied.value = false
    now.value = Date.now()

    if (demo.value)
      startDemo()
    else if (watch)
      await startWatch(isCurrent)
    else
      await startOnce(isCurrent)
  }

  onMounted(() => {
    void start()
  })

  onBeforeUnmount(() => {
    unmounted = true
    void stop()
  })

  return {
    status,
    permissionDenied,
    errorKind,
    position,
    now,
    start,
    stop,
  }
}
