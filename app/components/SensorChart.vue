<script setup lang="ts">
import type { SensorSample } from '~/utils/format'
import { defineChart, lineY } from '@tanstack/charts'
import { scaleLinear } from '@tanstack/charts/scales/linear'

const props = defineProps<{
  samples: SensorSample[]
  windowMs: number
  labels: string[]
  unit: string
  decimals: number
}>()

const { t, n } = useI18n()

const DASHES = [
  '',
  '6 4',
  '1.5 3',
  '8 3 2 3',
  '12 4',
  '2 2.5 6 2.5',
]

function colorFor(index: number): string {
  return `var(--app-chart-${(index % 4) + 1})`
}

function dashFor(index: number): string | undefined {
  return DASHES[index % DASHES.length] || undefined
}

function legendLineStyle(index: number): Record<string, string> {
  const styles = [
    'solid',
    'dashed',
    'dotted',
    'dashed',
    'dashed',
    'dotted',
  ]
  return {
    borderTop: `2px ${styles[index % styles.length]} ${colorFor(index)}`,
    width: '14px',
    height: '0',
  }
}

const latest = computed(() => props.samples.at(-1)?.values ?? [])

const legendColumns = computed(() => {
  const count = props.labels.length
  if (count <= 1)
    return 1
  if (count === 2)
    return 2
  if (count === 3)
    return 3
  if (count === 4)
    return 2
  return 3
})

const ariaLabel = computed(() =>
  t('sensor.chartAria', {
    series: props.labels.join(', '),
  }),
)

function relativeLabel(offset: number): string {
  if (offset <= 0)
    return t('common.now')

  const seconds = Math.round(offset / 1000)
  if (seconds < 60)
    return `−${n(seconds, 'compact')} ${t('units.secShort')}`

  const minutes = offset / 60000
  return `−${n(minutes, 'compact')} ${t('units.minShort')}`
}

function downsample<T>(rows: T[]): T[] {
  const maxPoints = 320
  if (rows.length <= maxPoints)
    return rows

  const stride = Math.ceil(rows.length / maxPoints)
  const sampled = rows.filter((_, index) => index % stride === 0)
  const last = rows.at(-1)
  if (last !== undefined && sampled.at(-1) !== last)
    sampled.push(last)

  return sampled
}

const definition = computed(() => {
  const now = props.samples.at(-1)?.t ?? Date.now()
  const spanMs = props.windowMs
  const span = spanMs / 1000
  const start = now - spanMs

  const series = props.labels.map((_, seriesIndex) =>
    props.samples
      .filter((sample) => {
        const value = sample.values[seriesIndex]
        return sample.t >= start && value !== undefined && Number.isFinite(value)
      })
      .map(sample => ({
        t: (sample.t - now) / 1000,
        v: sample.values[seriesIndex] as number,
      })),
  )

  let min = Number.POSITIVE_INFINITY
  let max = Number.NEGATIVE_INFINITY
  for (const rows of series) {
    for (const row of rows) {
      min = Math.min(min, row.v)
      max = Math.max(max, row.v)
    }
  }

  if (!Number.isFinite(min) || !Number.isFinite(max)) {
    min = 0
    max = 1
  }

  const scale = niceScale(min, max, 4)
  const yDecimals = scale.step >= 1
    ? 0
    : scale.step >= 0.1
      ? 1
      : 2

  return defineChart({
    marks: series.map((rows, index) =>
      lineY(downsample(rows), {
        x: 't',
        y: 'v',
        stroke: colorFor(index),
        strokeWidth: 1.6,
        strokeDasharray: dashFor(index),
        lineCap: 'round',
        lineJoin: 'round',
      }),
    ),
    scales: {
      x: {
        scale: scaleLinear().domain([-span, 0]),
        grid: true,
        axis: {
          tickLabels: { fontSize: 12 },
          ticks: {
            values: [-span, -span / 2, 0],
            format: value => relativeLabel(Math.abs(Number(value)) * 1000),
          },
        },
      },
      y: {
        scale: scaleLinear().domain([scale.min, scale.max]),
        grid: { stroke: 'var(--ui-border-muted)' },
        axis: {
          tickLabels: { fontSize: 12 },
          ticks: {
            values: scale.ticks,
            format: (value) => {
              const number = Number(value)
              return Number.isFinite(number)
                ? n(number, { key: 'number', minimumFractionDigits: yDecimals, maximumFractionDigits: yDecimals })
                : '—'
            },
          },
        },
      },
    },
    svgAnimation: false,
  })
})
</script>

<template>
  <div class="rounded-xl border border-muted bg-elevated px-2.5 pb-2.5 pt-2">
    <div
      class="grid gap-x-4 gap-y-1 px-1 pb-1.5"
      :style="{ gridTemplateColumns: `repeat(${legendColumns}, minmax(0, 1fr))` }"
      aria-hidden="true"
    >
      <span
        v-for="(label, index) in labels"
        :key="label"
        class="flex min-w-0 items-center gap-1.5 text-xs text-muted"
      >
        <span :style="legendLineStyle(index)" class="shrink-0" />
        <span class="truncate font-mono tabular-nums">{{ label }} · {{ latest[index] !== undefined && Number.isFinite(latest[index]) ? $n(latest[index], { key: 'number', minimumFractionDigits: decimals, maximumFractionDigits: decimals }) : '—' }}</span>
      </span>
    </div>
    <UChart
      :definition="definition"
      :tooltip="false"
      :aria-label="ariaLabel"
      role="img"
      :ui="{ base: 'opacity-100' }"
    />
  </div>
</template>
