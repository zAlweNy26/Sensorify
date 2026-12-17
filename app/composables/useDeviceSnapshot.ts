import type { PluginListenerHandle } from '@capacitor/core'
import type { BatteryData } from '@danyalwe/capacitor-battery'
import type { ConnectionData } from '@danyalwe/capacitor-connection'
import type { RuntimeInfo, SystemInformation } from '@danyalwe/capacitor-systeminfo'
import { Battery } from '@danyalwe/capacitor-battery'
import { Connection } from '@danyalwe/capacitor-connection'
import { SystemInfo } from '@danyalwe/capacitor-systeminfo'

export function useDeviceSnapshot() {
  const { t } = useI18n()
  const { demoMode } = usePreferences()
  const demo = computed(() => demoMode.value || isDemoMode())
  const battery = ref<BatteryData>()
  const network = ref<ConnectionData>()
  const runtime = ref<RuntimeInfo>()
  const system = ref<SystemInformation>()

  let session = 0
  let mounted = false
  let started = false
  let handles: PluginListenerHandle[] = []

  async function storeHandle(promise: Promise<PluginListenerHandle>, current: number): Promise<boolean> {
    const handle = await promise
    if (!mounted || current !== session) {
      await handle.remove().catch(() => {})
      return false
    }
    handles.push(handle)
    return true
  }

  async function cleanup() {
    mounted = false
    session += 1
    const registered = handles
    handles = []

    await Promise.allSettled(registered.map(handle => handle.remove()))
    if (started) {
      started = false
      await Promise.allSettled([
        Battery.stop(),
        Connection.stop(),
        SystemInfo.stop(),
      ])
    }
  }

  async function startNative(current: number) {
    const isCurrent = () => mounted && current === session
    started = true

    try {
      if (!await storeHandle(Battery.addListener('batteryChange', (data) => {
        battery.value = data
      }), current))
        return
      await Battery.start()
      if (!isCurrent())
        return

      if (!await storeHandle(Connection.addListener('connectionChange', (data) => {
        network.value = data
      }), current))
        return
      const connection = await Connection.getInfos()
      if (!isCurrent())
        return
      network.value = connection
      await Connection.start()
      if (!isCurrent())
        return

      if (!await storeHandle(SystemInfo.addListener('runtimeChange', (data) => {
        runtime.value = data
      }), current))
        return
      const systemInfo = await SystemInfo.getInfos()
      if (!isCurrent())
        return
      system.value = systemInfo
      await SystemInfo.start()
    }
    catch {
      // A plugin can be unavailable on the current platform.
    }
  }

  onMounted(() => {
    mounted = true
    if (demo.value) {
      battery.value = demoBatteryData()
      network.value = demoConnectionData({
        carrier: t('demo.carrier'),
        ssid: t('demo.ssid'),
      })
      runtime.value = demoRuntime()
      system.value = demoSystemInfo()
      return
    }

    const current = ++session
    void startNative(current)
  })

  onBeforeUnmount(() => {
    void cleanup()
  })

  return { battery, network, runtime, system }
}
