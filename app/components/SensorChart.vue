<script setup lang="ts">
import type { SensorSample } from '~/utils/format'
import { defineChart, lineY, ruleY, text } from '@tanstack/charts'
import { scaleLinear } from '@tanstack/charts/scales/linear'
import { arithmeticMean } from '~/utils/format'

const { samples, windowMs, labels, decimals, average = arithmeticMean } = defineProps<{
  samples: SensorSample[]
  windowMs: number
  labels: string[]
  decimals: number
  /** How the average line is computed, e.g. an energy average for decibels. */
  average?: (values: number[]) => number
}>()

const { t, n, locale } = useI18n()
const { chartStats } = usePreferences()

const Y_TICKS = 4

function colorFor(index: number): string {
  return `var(--app-chart-${(index % 4) + 1})`
}

function dashFor(index: number): string | undefined {
  return SERIES_DASHES[index % SERIES_DASHES.length] || undefined
}

function legendLineStyle(index: number): Record<string, string> {
  return {
    borderTop: `2px ${SERIES_BORDER_STYLES[index % SERIES_BORDER_STYLES.length]} ${colorFor(index)}`,
    width: '14px',
    height: '0',
  }
}

const latest = computed(() => samples.at(-1)?.values ?? [])

interface StatLine {
  key: 'max' | 'avg' | 'min'
  value: number
}

function statLines(values: number[]): StatLine[] {
  return [
    {
      key: 'max',
      value: values.reduce((a, b) => Math.max(a, b)),
    },
    {
      key: 'avg',
      value: average(values),
    },
    {
      key: 'min',
      value: values.reduce((a, b) => Math.min(a, b)),
    },
  ]
}

/** Labels only fit a single series; with several, the lines take the series colour instead. */
function statMarks(series: number[][], left: number) {
  const labelled = series.length === 1
  return series.flatMap((values, index) => values.length === 0
    ? []
    : statLines(values).flatMap(({ key, value }) => [
        ruleY([value], {
          stroke: labelled
            ? 'var(--ui-text-dimmed)'
            : colorFor(index),
          strokeOpacity: labelled ? 1 : 0.6,
          strokeWidth: 1,
          strokeDasharray: '4 3',
        }),
        ...labelled
          ? [
              text([
                { x: left, y: value, label: `${t(`chart.${key}`)} ${formatFixed(value, locale.value, decimals)}` },
              ], {
                x: 'x',
                y: 'y',
                text: 'label',
                anchor: 'start',
                dx: 4,
                dy: key === 'min'
                  ? 12
                  : -4,
                fontSize: 11,
                fill: 'var(--ui-text-muted)',
              }),
            ]
          : [],
      ]))
}

/** Legend columns by series count: four series sit in two even rows. */
const LEGEND_COLUMNS = [1, 1, 2, 3, 2]
const legendColumns = computed(() => LEGEND_COLUMNS[labels.length] ?? 3)

const ariaLabel = computed(() =>
  t('sensor.chartAria', {
    series: labels.join(', '),
  }),
)

function relativeLabel(offset: number): string {
  if (offset <= 0)
    return t('common.now')

  const seconds = Math.round(offset / 1000)
  if (seconds < 60)
    return `−${n(seconds, 'integer')} ${t('units.secShort')}`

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

/**
 * A rounded scale around the values. A flat line gets some room above and below.
 * A gap of floating-point noise counts as flat (an energy average of one reading lands a hair off it).
 */
function yScale(values: number[]) {
  let min = values.reduce((a, b) => Math.min(a, b), Number.POSITIVE_INFINITY)
  let max = values.reduce((a, b) => Math.max(a, b), Number.NEGATIVE_INFINITY)

  if (values.length === 0) {
    min = 0
    max = 1
  }
  else if (max - min <= Math.abs(max) * 1e-9) {
    const padding = Math.abs(min) * 0.1 || 1
    min -= padding
    max += padding
  }

  return scaleLinear().domain([min, max]).nice(Y_TICKS)
}

/** Enough decimals to tell two neighbouring ticks apart. The margin absorbs rounding errors. */
function decimalsForStep(step: number): number {
  return Math.max(0, Math.ceil(-Math.log10(step) - 1e-6))
}

/** One pass over the samples: each series keeps its finite readings inside the window, in seconds before `now`. */
function seriesInWindow(now: number) {
  const rows = labels.map(() => [] as { t: number, v: number }[])
  const values = labels.map(() => [] as number[])

  for (const sample of samples) {
    if (sample.t < now - windowMs)
      continue

    for (const [index, series] of rows.entries()) {
      const value = sample.values[index]
      if (!isFiniteNumber(value))
        continue

      series.push({ t: (sample.t - now) / 1000, v: value })
      values[index]!.push(value)
    }
  }

  return { rows, values }
}

const definition = computed(() => {
  const now = samples.at(-1)?.t ?? Date.now()
  const span = windowMs / 1000
  const { rows: series, values } = seriesInWindow(now)

  const y = yScale(values.flat())
  const yTicks = y.ticks(Y_TICKS)
  const yDecimals = decimalsForStep(yTicks[1]! - yTicks[0]!)

  return defineChart({
    marks: [
      ...chartStats.value
        ? statMarks(values, -span)
        : [],
      ...series.map((rows, index) =>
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
    ],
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
        scale: y,
        grid: { stroke: 'var(--ui-border-muted)' },
        axis: {
          tickLabels: { fontSize: 12 },
          ticks: {
            values: yTicks,
            format: value => formatFixed(Number(value), locale.value, yDecimals),
          },
        },
      },
    },
    svgAnimation: false,
  })
})
</script>

<template>
  <div class="rounded-xl border border-muted bg-elevated px-2.5 pt-2 pb-2.5">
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
        <span class="truncate font-mono tabular-nums">{{ label }} · {{ formatFixed(latest[index], locale, decimals) }}</span>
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
