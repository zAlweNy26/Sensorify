import type { BatteryData, BatteryInfo } from '@danyalwe/capacitor-battery'
import { Battery } from '@danyalwe/capacitor-battery'

export function useBattery() {
  const infos = ref<BatteryInfo>()
  const data = ref<BatteryData>()

  const device = useDeviceData({
    loadDemo() {
      infos.value = demoBatteryInfos()
      data.value = demoBatteryData()
    },
    async load() {
      infos.value = await Battery.getInfos()
    },
    stream: {
      plugin: Battery,
      listen: async () => Battery.addListener('batteryChange', (next) => {
        data.value = next
      }),
    },
  })

  return { infos, data, ...device }
}
