import { mountSuspended } from '@nuxt/test-utils/runtime'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useRouter } from '#imports'
import App from '~/app.vue'

type UrlListener = (event: { url: string }) => void

// Plain values: the plugin runs once, when the Nuxt test app starts, so its listener is kept across tests.
const native = vi.hoisted(() => ({
  urlListeners: [] as UrlListener[],
}))

vi.mock('@capacitor/app', () => ({
  App: {
    addListener: async (event: string, listener: UrlListener) => {
      if (event === 'appUrlOpen')
        native.urlListeners.push(listener)
    },
    minimizeApp: async () => {},
  },
}))

// Sends a link to the listener the plugin registered, as Android does when a widget is tapped.
function fireUrl(url: string) {
  native.urlListeners.at(-1)!({ url })
}

describe('widget links plugin', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('opens the page a widget link points to', async () => {
    await mountSuspended(App, { route: '/' })
    const push = vi.spyOn(useRouter(), 'push').mockResolvedValue(undefined)

    fireUrl('it.alwe.sensorify://sensor/accelerometer')

    expect(push).toHaveBeenCalledWith('/sensor/accelerometer')
  })

  it('opens the connection and system pages from the network and storage widgets', async () => {
    await mountSuspended(App, { route: '/' })
    const push = vi.spyOn(useRouter(), 'push').mockResolvedValue(undefined)

    fireUrl('it.alwe.sensorify://connection')
    fireUrl('it.alwe.sensorify://system')

    expect(push).toHaveBeenNthCalledWith(1, '/connection')
    expect(push).toHaveBeenNthCalledWith(2, '/system')
  })

  it('ignores links to any other route', async () => {
    await mountSuspended(App, { route: '/' })
    const push = vi.spyOn(useRouter(), 'push').mockResolvedValue(undefined)

    fireUrl('it.alwe.sensorify://sensor/gyroscope')

    expect(push).not.toHaveBeenCalled()
  })
})
