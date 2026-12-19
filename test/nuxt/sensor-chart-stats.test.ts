import type { VueWrapper } from '@vue/test-utils'
import type { SensorSample } from '~/utils/format'
import { mockNuxtImport, mountSuspended } from '@nuxt/test-utils/runtime'
import { flushPromises } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { usePreferences } from '#imports'
import SensorChart from '~/components/SensorChart.vue'
import SensorPage from '~/pages/sensor/[id].vue'
import { energyAverage } from '~/utils/sound'

// The `?demo` flag only works in development builds.
mockNuxtImport('isDemoMode', () => () => true)

const STAT_LINE = 'stroke-dasharray="4 3"'

function samplesOf(...series: number[][]) {
  const now = Date.now()
  const length = series[0]!.length
  return Array.from({ length }, (_, index) => ({
    t: now - (length - 1 - index) * 1000,
    values: series.map(values => values[index]!),
  }))
}

interface ChartProps {
  samples: SensorSample[]
  labels?: string[]
  average?: (values: number[]) => number
}

async function mountChart(props: ChartProps) {
  return mountSuspended(SensorChart, {
    props: {
      windowMs: 10_000,
      labels: ['Noise'],
      decimals: 1,
      ...props,
    },
  })
}

const statLines = (wrapper: VueWrapper) => wrapper.find('svg').html().split(STAT_LINE).length - 1

afterEach(() => {
  usePreferences().chartStats.value = true
  usePreferences().unitSystem.value = 'metric'
})

describe('sensor chart statistics lines', () => {
  it('marks the lowest, highest and average value of a single series', async () => {
    const wrapper = await mountChart({
      samples: samplesOf([4, 5, 6]),
    })
    const svg = wrapper.find('svg').text()

    expect(svg).toContain('Max 6.0')
    expect(svg).toContain('Average 5.0')
    expect(svg).toContain('Min 4.0')
    expect(statLines(wrapper)).toBe(3)
  })

  it('only measures the readings inside the visible window', async () => {
    const now = Date.now()
    const wrapper = await mountChart({
      samples: [
        {
          t: now - 60_000,
          values: [100],
        },
        {
          t: now - 1000,
          values: [4],
        },
        {
          t: now,
          values: [6],
        },
      ],
    })

    expect(wrapper.find('svg').text()).toContain('Max 6.0')
    expect(wrapper.find('svg').text()).not.toContain('100')
  })

  it('uses the average the caller passes, such as a sound energy average', async () => {
    const wrapper = await mountChart({
      samples: samplesOf([-10, 10]),
      average: energyAverage,
    })

    expect(wrapper.find('svg').text()).toContain('Average 7.0')
  })

  it('draws unlabelled lines in each series colour when there are several series', async () => {
    const wrapper = await mountChart({
      samples: samplesOf([1, 2, 3], [4, 5, 6]),
      labels: ['X', 'Y'],
    })

    expect(statLines(wrapper)).toBe(6)
    expect(wrapper.find('svg').text()).not.toMatch(/Max|Average|Min/)
  })

  it('stays well formed for a flat line and for no data', async () => {
    const flat = await mountChart({
      samples: samplesOf([-4.512364464326503, -4.512364464326503]),
    })
    expect(flat.find('svg').html()).not.toContain('NaN')
    expect(flat.find('svg').text()).toContain('Average -4.5')

    const empty = await mountChart({ samples: [] })
    expect(statLines(empty)).toBe(0)
  })

  it('draws no lines or labels when the setting is off', async () => {
    usePreferences().chartStats.value = false
    const wrapper = await mountChart({
      samples: samplesOf([4, 5, 6]),
    })

    expect(statLines(wrapper)).toBe(0)
    expect(wrapper.find('svg').text()).not.toMatch(/Max|Average|Min/)
  })
})

describe('statistics lines on the sensor pages', () => {
  async function mountSensor(key: string) {
    const wrapper = await mountSuspended(SensorPage, { route: `/sensor/${key}` })
    await flushPromises()
    await vi.waitFor(() => expect(statLines(wrapper)).toBeGreaterThan(0), { timeout: 2000 })
    return wrapper
  }

  it('labels the lines on a single-value sensor chart', async () => {
    const wrapper = await mountSensor('pressure')

    expect(statLines(wrapper)).toBe(3)
    expect(wrapper.find('svg').text()).toMatch(/Max \d/)
    wrapper.unmount()
  })

  it('measures the chart and the stats table in the chosen unit system', async () => {
    usePreferences().unitSystem.value = 'imperial'
    const wrapper = await mountSensor('temperature')
    const max = wrapper.find('svg').text().match(/Max (\d+\.\d)/)?.[1]

    // The demo room sits near 24.6 °C, about 76 °F.
    expect(Number(max)).toBeGreaterThan(70)
    expect(wrapper.find('table').text()).toContain(max)
    wrapper.unmount()
  })

  it('draws three lines per axis on a three-axis sensor chart', async () => {
    const wrapper = await mountSensor('gyroscope')

    expect(statLines(wrapper)).toBe(9)
    wrapper.unmount()
  })
})
