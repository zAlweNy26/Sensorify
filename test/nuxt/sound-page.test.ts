import { mockNuxtImport, mountSuspended } from '@nuxt/test-utils/runtime'
import { flushPromises } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { usePreferences } from '#imports'
import SoundPage from '~/pages/sound.vue'

// The `?demo` flag only works in development builds.
mockNuxtImport('isDemoMode', () => () => true)

describe('sound meter statistics', () => {
  it('shows the statistics only on the chart, without a table or reset', async () => {
    const wrapper = await mountSuspended(SoundPage, { route: '/sound' })
    await flushPromises()

    expect(wrapper.find('table').exists()).toBe(false)
    expect(wrapper.text()).not.toContain('Statistics')
    expect(wrapper.findAll('button').some(button => button.text() === 'Reset')).toBe(false)
    wrapper.unmount()
  })

  it('marks the quietest, loudest and average level on the chart', async () => {
    const wrapper = await mountSuspended(SoundPage, { route: '/sound' })
    await flushPromises()
    const chartText = () => wrapper.find('svg[aria-label^="Line chart"]').text()

    expect(chartText()).toMatch(/Min -?\d/)
    expect(chartText()).toMatch(/Max -?\d/)
    expect(chartText()).toMatch(/Average -?\d/)
    expect(wrapper.text()).toContain('energy average')
    wrapper.unmount()
  })

  it('hides the lines and the average note when the setting is off', async () => {
    usePreferences().chartStats.value = false
    const wrapper = await mountSuspended(SoundPage, { route: '/sound' })
    await flushPromises()

    expect(wrapper.find('svg[aria-label^="Line chart"]').text()).not.toMatch(/Min|Max|Average/)
    expect(wrapper.text()).not.toContain('energy average')
    wrapper.unmount()
    usePreferences().chartStats.value = true
  })

  it('describes the current level in words', async () => {
    const wrapper = await mountSuspended(SoundPage, { route: '/sound' })
    await flushPromises()

    // The demo signal stays between the quiet and moderate bands.
    expect(wrapper.text()).toMatch(/Quiet|Moderate/)
    expect(wrapper.text()).not.toContain('sound.')
    wrapper.unmount()
  })
})
