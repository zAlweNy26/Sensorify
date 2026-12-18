import type { ComponentPublicInstance } from 'vue'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import { flushPromises } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useColorMode } from '#imports'
import SettingTabs from '~/components/SettingTabs.vue'
import Settings from '~/pages/settings.vue'

async function pickTheme(value: string) {
  const wrapper = await mountSuspended(Settings, { route: '/settings' })
  const tabs = wrapper.findAllComponents(SettingTabs)[0]!.vm as ComponentPublicInstance
  // The real tabs emit on focus and again on press.
  tabs.$emit('update:modelValue', value)
  tabs.$emit('update:modelValue', value)
}

describe('theme change', () => {
  afterEach(() => {
    Reflect.deleteProperty(document, 'startViewTransition')
  })

  it('switches the theme inside a view transition', async () => {
    const startViewTransition = vi.fn((update: () => Promise<void>) => void Promise.resolve().then(update))
    Object.assign(document, { startViewTransition })

    await pickTheme('dark')

    await flushPromises()
    expect(startViewTransition).toHaveBeenCalledOnce()
    expect(useColorMode().preference).toBe('dark')
  })

  it('still switches the theme when view transitions are unsupported', async () => {
    Object.assign(document, { startViewTransition: undefined })

    await pickTheme('light')

    expect(useColorMode().preference).toBe('light')
  })
})
