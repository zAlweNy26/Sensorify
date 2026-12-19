import type { ShareReading } from '~/utils/share'
import { mockNuxtImport, mountSuspended } from '@nuxt/test-utils/runtime'
import { flushPromises } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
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

  it('keeps the last 10 seconds of levels, and shares a copy of them', async () => {
    vi.useFakeTimers({
      toFake: [
        'setTimeout',
        'clearTimeout',
        'setInterval',
        'clearInterval',
        'Date',
      ],
    })
    const wrapper = await mountSuspended(SoundPage, { route: '/sound' })
    await flushPromises()
    await vi.advanceTimersByTimeAsync(30_000)

    const reading = wrapper.findComponent({ name: 'ShareButton' }).props('reading') as () => ShareReading
    const { samples } = reading().chart!
    const last = samples.at(-1)!.t
    // One demo level every 250 ms at the balanced rate, both window ends included.
    expect(samples).toHaveLength(41)
    expect(samples[0]!.t).toBe(last - 10_000)

    await vi.advanceTimersByTimeAsync(1000)
    expect(samples.at(-1)!.t).toBe(last)
    wrapper.unmount()
    vi.useRealTimers()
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
