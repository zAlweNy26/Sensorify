import { mountSuspended } from '@nuxt/test-utils/runtime'
import { describe, expect, it } from 'vitest'
import { useRouter } from '#imports'
import BottomTabs from '~/components/BottomTabs.vue'

describe('page navigation', () => {
  it.each([
    ['/', undefined, '/'],
    ['/missing', undefined, '/missing'],
    ['/settings', undefined, '/settings'],
    ['/settings/', undefined, '/settings'],
    ['/battery', '/', '/'],
    ['/connection', '/', '/'],
    ['/system', '/', '/'],
    ['/camera', '/', '/'],
    ['/gps', '/', '/'],
    ['/sound', '/', '/'],
    ['/sensor/accelerometer', '/', '/'],
    ['/missing/gyroscope', '/missing', '/missing'],
    ['/privacy', '/settings', '/settings'],
  ])('opens %s with the right back target and tab', async (path, parent, activeTab) => {
    const { meta } = useRouter().resolve(path)
    expect(meta.titleKey).toBeTruthy()
    expect(meta.parent).toBe(parent)

    const tabs = await mountSuspended(BottomTabs, { route: path })
    const active = tabs.findAll('a[aria-current="page"]')
    expect(active.map(link => link.attributes('href'))).toEqual([activeTab])
  })
})
