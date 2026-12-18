import type { RuntimeInfo, SystemInformation } from '@danyalwe/capacitor-systeminfo'
import { SystemInfo } from '@danyalwe/capacitor-systeminfo'

function usageOf(used?: number, total?: number) {
  return {
    used,
    total,
    percent: used !== undefined && total !== undefined && total > 0
      ? (used / total) * 100
      : null,
  }
}

export function useSystem() {
  const infos = ref<SystemInformation>()
  const runtime = ref<RuntimeInfo>()

  const device = useDeviceData({
    loadDemo() {
      infos.value = demoSystemInfo()
      runtime.value = demoRuntime()
    },
    async load() {
      infos.value = await SystemInfo.getInfos()
    },
    stream: {
      plugin: SystemInfo,
      listen: async () => SystemInfo.addListener('runtimeChange', (next) => {
        runtime.value = next
      }),
    },
  })

  const usage = computed(() => ({
    ram: usageOf(runtime.value?.usedRAM, infos.value?.totalRAM),
    storage: usageOf(runtime.value?.usedHDD, infos.value?.totalHDD),
    sd: usageOf(runtime.value?.usedSD, infos.value?.totalSD),
  }))

  return { infos, usage, ...device }
}
