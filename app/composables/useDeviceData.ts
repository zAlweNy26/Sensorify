import type { PluginListenerHandle } from '@capacitor/core'

interface StreamPlugin {
  start: () => Promise<unknown>
  stop: () => Promise<unknown>
}

interface DeviceStream {
  plugin: StreamPlugin
  listen: () => Promise<PluginListenerHandle>
  /** Starts the plugin with options; `plugin.start()` when omitted. */
  start?: () => Promise<unknown>
}

export interface DeviceDataOptions {
  loadDemo: () => void
  load: () => Promise<void>
  stream?: DeviceStream
}

export type DeviceDataStatus = 'loading' | 'ready' | 'error'

// Native streams are global and `stop()` ends them for everyone, while pages overlap
// during transitions: only the last user may stop a plugin.
const streamUsers = new Map<StreamPlugin, number>()

function usersOf(plugin: StreamPlugin) {
  return streamUsers.get(plugin) ?? 0
}

function addUser(plugin: StreamPlugin, change: 1 | -1) {
  streamUsers.set(plugin, usersOf(plugin) + change)
}

/** Loads data from a device plugin and keeps it live until the component unmounts. */
export function useDeviceData({ loadDemo, load, stream }: DeviceDataOptions) {
  const { demo } = usePreferences()
  const status = ref<DeviceDataStatus>('loading')
  const errorMessage = ref('')

  let session = 0
  let disconnect: (() => Promise<void>) | undefined

  async function connect({ plugin, listen, start }: DeviceStream, isCurrent: () => boolean) {
    const handle = await listen()
    if (!isCurrent()) {
      await handle.remove().catch(() => {})
      return
    }

    addUser(plugin, 1)
    disconnect = async () => {
      disconnect = undefined
      addUser(plugin, -1)
      await handle.remove().catch(() => {})
      if (usersOf(plugin) === 0)
        await plugin.stop().catch(() => {})
    }
    await (start
      ? start()
      : plugin.start())

    // On the web `start()` can finish after the `stop()` of a page that already left.
    if (!isCurrent() && usersOf(plugin) === 0)
      await plugin.stop().catch(() => {})
  }

  async function reload() {
    const current = ++session
    const isCurrent = () => current === session

    status.value = 'loading'
    errorMessage.value = ''

    try {
      await disconnect?.()
      if (!isCurrent())
        return

      if (demo.value)
        loadDemo()

      else {
        await load()
        if (stream && isCurrent())
          await connect(stream, isCurrent)
      }

      if (isCurrent())
        status.value = 'ready'
    }
    catch (cause) {
      if (!isCurrent())
        return

      await disconnect?.()
      status.value = 'error'
      errorMessage.value = toErrorMessage(cause)
    }
  }

  onMounted(reload)

  onBeforeUnmount(() => {
    session += 1
    void disconnect?.()
  })

  return { status, errorMessage, reload }
}
