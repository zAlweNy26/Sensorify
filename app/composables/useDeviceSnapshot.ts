import type { BatteryData } from '@danyalwe/capacitor-battery'
import type { ConnectionData } from '@danyalwe/capacitor-connection'
import type { RuntimeInfo, SystemInformation } from '@danyalwe/capacitor-systeminfo'
import { Battery } from '@danyalwe/capacitor-battery'
import { Connection } from '@danyalwe/capacitor-connection'
import { SystemInfo } from '@danyalwe/capacitor-systeminfo'

export function useDeviceSnapshot() {
  const { demoMode } = usePreferences()
  const demo = computed(() => demoMode.value || isDemoMode())
  const battery = ref<BatteryData>()
  const network = ref<ConnectionData>()
  const runtime = ref<RuntimeInfo>()
  const system = ref<SystemInformation>()

  onMounted(() => {
    if (demo.value) {
      battery.value = demoBatteryData()
      network.value = demoConnectionData()
      runtime.value = demoRuntime()
      system.value = demoSystemInfo()
      return
    }

    Battery.addListener('batteryChange', (data) => {
      battery.value = data
    }).catch(() => {})
    Battery.start().catch(() => {})

    Connection.getInfos().then((data) => {
      network.value = data
    }).catch(() => {})
    Connection.addListener('connectionChange', (data) => {
      network.value = data
    }).catch(() => {})

    SystemInfo.getInfos().then((data) => {
      system.value = data
    }).catch(() => {})
    SystemInfo.addListener('runtimeChange', (data) => {
      runtime.value = data
    }).catch(() => {})
    SystemInfo.start().catch(() => {})
  })

  onBeforeUnmount(() => {
    if (demo.value)
      return

    Battery.stop().catch(() => {})
    Battery.removeAllListeners().catch(() => {})
    Connection.stop().catch(() => {})
    Connection.removeAllListeners().catch(() => {})
    SystemInfo.stop().catch(() => {})
    SystemInfo.removeAllListeners().catch(() => {})
  })

  return { battery, network, runtime, system }
}
