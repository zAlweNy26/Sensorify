import type { PermissionStatus, Position, PositionOptions } from '@capacitor/geolocation'
import type { LocationErrorKind } from '~/utils/location'
import { Geolocation } from '@capacitor/geolocation'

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

function isGranted(permission: PermissionStatus | null | undefined): boolean {
  return permission?.location === 'granted' || permission?.coarseLocation === 'granted'
}

export function useLocation(options: UseLocationOptions = {}) {
  const watch = options.watch ?? false
  const { demoMode } = usePreferences()
  const demo = computed(() => demoMode.value || isDemoMode())

  const status = ref<LocationStatus>('loading')
  const permissionDenied = ref(false)
  const errorKind = ref<LocationErrorKind | null>(null)
  const position = ref<Position | null>(null)
  const now = ref(Date.now())

  let watchId: string | null = null
  let demoTimer: ReturnType<typeof setInterval> | null = null
  let ticker: ReturnType<typeof setInterval> | null = null
  let session = 0
  let unmounted = false

  function stopTimers() {
    if (demoTimer) {
      clearInterval(demoTimer)
      demoTimer = null
    }
    if (ticker) {
      clearInterval(ticker)
      ticker = null
    }
  }

  async function releaseWatch() {
    const id = watchId
    watchId = null
    if (!id)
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
    stopTimers()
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

  async function start() {
    await stop()
    if (unmounted)
      return

    const current = ++session
    const isCurrent = () => !unmounted && current === session

    errorKind.value = null
    permissionDenied.value = false
    now.value = Date.now()

    if (demo.value) {
      if (watch) {
        const startedAt = Date.now()
        const update = () => {
          const elapsed = (Date.now() - startedAt) / 1000
          position.value = demoLocationPosition(elapsed)
          now.value = Date.now()
          status.value = 'ready'
        }
        update()
        demoTimer = setInterval(update, 1000)
      }
      else {
        position.value = demoLocationPosition(0)
        status.value = 'ready'
      }
      return
    }

    if (!watch) {
      status.value = 'loading'

      let permission: PermissionStatus | null = null
      try {
        permission = await Geolocation.checkPermissions()
      }
      catch (error) {
        if (!isCurrent())
          return

        const kind = classifyLocationError(error)
        if (kind === 'denied' || kind === 'services-disabled') {
          applyError(error)
          return
        }

        status.value = 'prompt'
        return
      }

      if (!isCurrent())
        return

      if (!isGranted(permission)) {
        const denied = permission?.location === 'denied' || permission?.coarseLocation === 'denied'
        permissionDenied.value = denied
        errorKind.value = denied ? 'denied' : null
        status.value = denied ? 'denied' : 'prompt'
        return
      }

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
      return
    }

    status.value = 'loading'

    if (getAppPlatform() !== 'web') {
      try {
        const permission = await Geolocation.requestPermissions({
          permissions: ['location'],
        })
        if (!isCurrent())
          return

        if (!isGranted(permission)) {
          permissionDenied.value = true
          errorKind.value = 'denied'
          status.value = 'denied'
          return
        }
      }
      catch (error) {
        if (!isCurrent())
          return
        applyError(error)
        return
      }
    }

    status.value = 'waiting'
    ticker = setInterval(() => {
      now.value = Date.now()
    }, 1000)

    let failed = false
    try {
      const id = await Geolocation.watchPosition(POSITION_OPTIONS, (next, error) => {
        if (!isCurrent())
          return

        if (error) {
          failed = true
          stopTimers()
          applyError(error)
          void releaseWatch()
          return
        }

        if (next) {
          position.value = next
          now.value = Date.now()
          errorKind.value = null
          permissionDenied.value = false
          status.value = 'ready'
        }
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
      stopTimers()
      applyError(error)
    }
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
