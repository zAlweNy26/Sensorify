import { mountSuspended } from '@nuxt/test-utils/runtime'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useRouter } from '#imports'
import App from '~/app.vue'

type BackListener = (event: { canGoBack: boolean }) => void

// Plain values: the plugin runs before the test, and Vitest clears mock calls in between.
const native = vi.hoisted(() => ({
  listeners: [] as BackListener[],
  minimized: 0,
}))

vi.mock('@capacitor/app', () => ({
  App: {
    addListener: async (event: string, listener: BackListener) => {
      if (event === 'backButton')
        native.listeners.push(listener)
    },
    minimizeApp: async () => {
      native.minimized++
    },
  },
}))

describe('back-button plugin', () => {
  beforeEach(() => {
    native.minimized = 0
  })

  it('returns to the previous route when there is one', async () => {
    await mountSuspended(App, { route: '/settings' })
    const back = vi.spyOn(useRouter(), 'back').mockImplementation(() => {})

    expect(native.listeners).toHaveLength(1)
    native.listeners[0]!({ canGoBack: true })

    expect(back).toHaveBeenCalledOnce()
    expect(native.minimized).toBe(0)
    back.mockRestore()
  })

  it('leaves the app from the first page', () => {
    const back = vi.spyOn(useRouter(), 'back').mockImplementation(() => {})

    native.listeners[0]!({ canGoBack: false })

    expect(back).not.toHaveBeenCalled()
    expect(native.minimized).toBe(1)
    back.mockRestore()
  })
})
