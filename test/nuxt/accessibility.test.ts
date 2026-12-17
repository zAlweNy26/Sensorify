import { mountSuspended } from '@nuxt/test-utils/runtime'
import { describe, expect, it } from 'vitest'
import DefRow from '~/components/DefRow.vue'
import MeterBar from '~/components/MeterBar.vue'
import PageSection from '~/components/PageSection.vue'

describe('shared data components', () => {
  it('renders DefRow as semantic definition terms without truncating values', async () => {
    const wrapper = await mountSuspended(DefRow, {
      props: {
        label: 'Technology',
        value: 'A deliberately long value that should wrap rather than truncate',
      },
    })

    expect(wrapper.find('dl').exists()).toBe(true)
    expect(wrapper.find('dt').text()).toBe('Technology')
    const description = wrapper.find('dd')
    expect(description.text()).toContain('A deliberately long value')
    expect(description.classes()).not.toContain('truncate')
  })

  it('leaves MeterBar indeterminate when no value is available', async () => {
    const wrapper = await mountSuspended(MeterBar, {
      props: { value: null, label: 'RAM usage' },
    })

    const bar = wrapper.find('[role="progressbar"]')
    expect(bar.exists()).toBe(true)
    expect(bar.attributes('aria-label')).toBe('RAM usage')
    expect(bar.attributes('aria-valuenow')).toBeUndefined()
  })
})
