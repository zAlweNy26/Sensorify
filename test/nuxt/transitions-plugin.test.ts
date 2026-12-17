import { mountSuspended } from '@nuxt/test-utils/runtime'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useRouter } from '#imports'
import App from '~/app.vue'

const setNavigation = vi.hoisted(() => vi.fn())

vi.mock('@capgo/capacitor-transitions/vue', () => ({
  initTransitions: () => {},
  setNavigation,
}))

async function visit(path: string, position: number) {
  window.history.replaceState({ position }, '')
  await useRouter().push(path)
}

describe('transitions plugin', () => {
  afterEach(() => window.history.replaceState(null, ''))

  it('records every push as a new step and leaves back navigation to the outlet', async () => {
    await mountSuspended(App, { route: '/' })
    await visit('/settings', 1)
    setNavigation.mockClear()

    await visit('/privacy', 2)
    expect(setNavigation).toHaveBeenLastCalledWith('forward', 'forward')

    await visit('/settings', 3)
    expect(setNavigation).toHaveBeenLastCalledWith('forward', 'back')

    await visit('/privacy', 2)
    expect(setNavigation).toHaveBeenCalledTimes(2)
  })
})
