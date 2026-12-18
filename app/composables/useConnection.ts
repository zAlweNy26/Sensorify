import type { ConnectionData } from '@danyalwe/capacitor-connection'
import { Connection } from '@danyalwe/capacitor-connection'

export interface UseConnectionOptions {
  /** Only pages dedicated to the connection may show the system permission dialog. */
  askPermission?: boolean
}

export function useConnection({ askPermission = false }: UseConnectionOptions = {}) {
  const { t } = useI18n()
  const data = ref<ConnectionData>({ sims: [] })
  const permissionDenied = ref(false)

  const device = useDeviceData({
    loadDemo() {
      data.value = demoConnectionData({
        carrier: t('demo.carrier'),
        ssid: t('demo.ssid'),
      })
      permissionDenied.value = false
    },
    async load() {
      if (askPermission) {
        const permission = await Connection.requestPermissions().catch(() => null)
        permissionDenied.value = permission?.connection === 'denied'
      }
      data.value = await Connection.getInfos()
    },
    stream: {
      plugin: Connection,
      listen: async () => Connection.addListener('connectionChange', (next) => {
        data.value = next
      }),
    },
  })

  return { data, permissionDenied, ...device }
}
