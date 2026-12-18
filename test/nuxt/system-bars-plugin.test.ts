import { mountSuspended } from '@nuxt/test-utils/runtime'
import { flushPromises } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick } from 'vue'
import { useColorMode } from '#imports'

// A plain array: the plugin runs before the test, and Vitest clears mock calls in between.
const styles = vi.hoisted((): string[] => [])

vi.mock('@capacitor/core', async importOriginal => ({
  ...await importOriginal<typeof import('@capacitor/core')>(),
  SystemBars: {
    setStyle: async ({ style }: { style: string }) => {
      styles.push(style)
    },
  },
}))

vi.mock('@capacitor/preferences', () => ({
  Preferences: {
    get: vi.fn(async () => ({ value: null })),
    set: vi.fn(async () => {}),
  },
}))

let setPreference: (value: 'dark' | 'light') => void = () => {}

const ThemeProbe = defineComponent({
  setup() {
    const colorMode = useColorMode()
    setPreference = (value) => {
      colorMode.preference = value
    }
    return () => h('div', colorMode.value)
  },
})

describe('system-bars plugin', () => {
  it('applies a style on launch and follows live theme changes', async () => {
    await mountSuspended(ThemeProbe)
    await flushPromises()
    expect(styles).toHaveLength(1)

    for (const [preference, style] of [
      ['dark', 'DARK'],
      ['light', 'LIGHT'],
    ] as const) {
      setPreference(preference)
      await nextTick()
      await flushPromises()
      expect(styles.at(-1)).toBe(style)
    }
  })
})
