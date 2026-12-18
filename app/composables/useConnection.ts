import type { ConnectionData } from '@danyalwe/capacitor-connection'
import { Geolocation } from '@capacitor/geolocation'
import { Connection } from '@danyalwe/capacitor-connection'

export interface UseConnectionOptions {
  /** Only pages dedicated to the connection may show the system permission dialog. */
  askPermission?: boolean
}

/** Shows the permission dialog and returns whether the permission is denied. */
async function requestConnectionPermission(): Promise<boolean> {
  try {
    const { connection } = await Connection.requestPermissions()
    return connection === 'denied'
  }
  catch {
    // Android rejects the request after the dialog: the app manifest removes
    // READ_PHONE_STATE, which the plugin also asks for. Location is the one that counts.
    const location = await Geolocation.checkPermissions().catch(() => null)
    return location?.location === 'denied'
  }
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
      if (askPermission)
        permissionDenied.value = await requestConnectionPermission()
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
