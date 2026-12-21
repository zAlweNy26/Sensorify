import { mountSuspended } from '@nuxt/test-utils/runtime'
import { describe, expect, it, vi } from 'vitest'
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

describe('widget links plugin', () => {
  it('opens the page a widget link points to', async () => {
    await mountSuspended(App, { route: '/' })
    const push = vi.spyOn(useRouter(), 'push').mockResolvedValue(undefined as never)

    native.urlListeners.at(-1)!({ url: 'it.alwe.sensorify://sensor/accelerometer' })

    expect(push).toHaveBeenCalledWith('/sensor/accelerometer')
    push.mockRestore()
  })

  it('ignores links to any other route', async () => {
    await mountSuspended(App, { route: '/' })
    const push = vi.spyOn(useRouter(), 'push').mockResolvedValue(undefined as never)

    native.urlListeners.at(-1)!({ url: 'it.alwe.sensorify://sensor/gyroscope' })

    expect(push).not.toHaveBeenCalled()
    push.mockRestore()
  })
})
