<script setup lang="ts">
const { preview = false } = defineProps<{
  /** Shows sample data, for sensors the device lacks. */
  preview?: boolean
}>()

const route = useRoute()
const { t, locale, n } = useI18n()
const key = String(route.params.id || '')
const meta = requireSensor(key)
const { chartWindow, unitSystem } = usePreferences()
const {
  status,
  error,
  values,
  samples,
  infos,
  paused,
  demo,
  retry,
  togglePause,
} = useSensorStream({ type: meta.type, key: meta.key, preview })

const windowMs = ref(chartWindow.value)
const windows = useChartWindows()

const unit = computed(() => meta.unitKey
  ? t(`units.${meta.unitKey}`)
  : getDisplayUnit(meta.unit, unitSystem.value))
const usesConvertedValues = computed(() => unitSystem.value === 'imperial' && hasUnitConversion(meta.unit))
const displayValues = computed(() => usesConvertedValues.value
  ? convertValues(values.value)
  : values.value)
const seriesLabels = computed(() => axisLabelsFor(values.value.length || meta.axes))
const showResultantLayout = computed(() => meta.axes === 1 || meta.axes === 3)
const gridClass = computed(() => {
  const count = seriesLabels.value.length
  if (count <= 1)
    return 'grid-cols-1'

  if (count === 3 || count === 6)
    return 'grid-cols-3'

  return 'grid-cols-2'
})

const readout = computed(() => {
  if (!showResultantLayout.value)
    return null

  return resultant(displayValues.value)
})

const statusLabel = computed(() => {
  switch (status.value) {
    case 'live':
      return t('sensor.live')
    case 'paused':
      return t('sensor.paused')
    case 'denied':
      return t('common.permissionDenied')
    case 'unavailable':
      return t('common.unavailable')
    case 'error':
      return t('common.errorTitle')
    default:
      return t('sensor.waiting')
  }
})

const statusClass = computed(() => {
  if (status.value === 'live')
    return 'text-primary'

  if (status.value === 'error' || status.value === 'denied')
    return 'text-app-danger'

  return 'text-muted'
})

/** The one window slice that the chart, the stats and the share card all read. */
const windowSamples = computed(() => {
  const all = samples.value
  const end = all.at(-1)?.t ?? Date.now()
  const inWindow = all.filter(sample => sample.t >= end - windowMs.value)
  return usesConvertedValues.value
    ? inWindow.map(sample => ({
        ...sample,
        values: convertValues(sample.values),
      }))
    : inWindow
})

const stats = computed(() => allSeriesStats(windowSamples.value, seriesLabels.value.length))

function convertValues(readings: number[]): number[] {
  return readings.map(value => convertUnitValue(value, meta.unit, unitSystem.value))
}

function requireSensor(sensorKey: string): SensorMeta {
  const sensor = sensorByKey(sensorKey)
  if (!sensor) {
    throw createError({
      status: 404,
      statusText: t('sensor.notFound'),
      fatal: true,
    })
  }
  return sensor
}

function format(value: number | null | undefined): string {
  return formatFixed(value, locale.value, meta.decimals)
}

function shareReading(): ShareReading {
  return {
    label: meta.axes === 3
      ? t('sensor.resultant')
      : undefined,
    value: readout.value === null
      ? undefined
      : format(readout.value),
    unit: unit.value,
    rows: seriesLabels.value.length > 1
      ? seriesLabels.value.map((label, index) => ({
          label,
          value: `${format(displayValues.value[index])} ${unit.value}`.trim(),
        }))
      : [],
    chart: {
      samples: windowSamples.value,
      series: seriesLabels.value.length,
    },
    time: samples.value.at(-1)?.t,
    demo: demo.value,
  }
}

const specs = computed(() => {
  const data = infos.value
  if (!data)
    return []

  const suffix = unit.value
    ? ` ${unit.value}`
    : ''
  const resolution = convertUnitValue(data.resolution, meta.unit, unitSystem.value)
  const maxRange = convertUnitValue(data.maxRange, meta.unit, unitSystem.value)

  return [
    {
      label: t('sensor.vendor'),
      value: data.vendor,
    },
    {
      label: t('sensor.version'),
      value: String(data.version),
    },
    {
      label: t('sensor.power'),
      value: `${n(data.power, { key: 'compact', maximumFractionDigits: 2 })} mA`,
    },
    {
      label: t('sensor.resolution'),
      value: `${n(resolution, { key: 'compact', maximumFractionDigits: 4 })}${suffix}`,
    },
    {
      label: t('sensor.range'),
      value: `±${n(maxRange, { key: 'compact', maximumFractionDigits: 2 })}${suffix}`,
    },
    {
      label: t('sensor.minDelay'),
      value: formatMicroseconds(data.minDelay, locale.value),
    },
    {
      label: t('sensor.maxDelay'),
      value: formatMicroseconds(data.maxDelay, locale.value),
    },
  ]
})
</script>

<template>
  <div>
    <div class="flex items-center justify-between">
      <span class="text-sm font-medium text-muted">{{ t(`groups.${meta.group}`) }}</span>
      <div class="flex items-center gap-2">
        <DemoBadge v-if="demo" />
        <span class="flex items-center gap-1.5 text-sm font-medium" :class="statusClass" role="status" aria-live="polite">
          {{ statusLabel }}
        </span>
        <ShareButton
          :title="t(`sensors.${meta.key}.title`)"
          :reading="shareReading"
          :disabled="values.length === 0"
        />
      </div>
    </div>

    <p class="my-2 text-sm text-muted">
      {{ t(`sensors.${meta.key}.about`) }}
    </p>

    <StatePanel
      v-if="status === 'unavailable'"
      icon="i-ph-device-mobile"
      :title="t('sensor.unavailable')"
      :description="t('sensor.unavailableHint')"
    >
      <template #action>
        <UButton to="/missing" color="primary" size="sm" class="min-h-10">
          {{ t('missing.title') }}
        </UButton>
      </template>
    </StatePanel>

    <StatePanel
      v-else-if="status === 'denied'"
      icon="i-ph-lock"
      tone="warning"
      :title="t('common.permissionDenied')"
      :description="t('common.permissionHint')"
      @retry="retry"
    />

    <StatePanel
      v-else-if="status === 'error'"
      icon="i-ph-warning-circle"
      tone="error"
      :title="t('common.errorTitle')"
      :description="error ?? undefined"
      @retry="retry"
    />

    <div v-else class="grid grid-cols-1 gap-x-5 gap-y-4 md:grid-cols-5">
      <div class="min-w-0 md:col-span-3">
        <div class="pt-1">
          <template v-if="showResultantLayout">
            <div class="text-sm font-medium text-muted">
              {{ meta.axes === 1 ? t('sensor.value') : t('sensor.resultant') }}
            </div>
            <div class="flex items-end gap-2">
              <span
                v-if="readout !== null"
                class="pt-3 font-mono text-6xl leading-none font-semibold tracking-tighter tabular-nums"
                :class="status === 'live' ? 'text-primary' : 'text-highlighted'"
              >{{ format(readout) }}</span>
              <USkeleton v-else class="h-15 w-36 rounded-md" />
              <span v-if="unit" class="pb-2 font-mono text-base text-muted tabular-nums">{{ unit }}</span>
            </div>
          </template>

          <div v-if="seriesLabels.length > 1" class="mt-3 grid gap-2.5" :class="gridClass">
            <div v-for="(label, index) in seriesLabels" :key="label">
              <div class="text-xs font-medium text-muted">
                {{ label }}
              </div>
              <div
                class="mt-0.5 font-mono text-lg font-medium tabular-nums"
                :class="(displayValues[index] ?? 0) < 0 ? 'text-muted' : 'text-default'"
              >
                {{ format(displayValues[index]) }}
              </div>
            </div>
          </div>

          <CompassDial v-if="meta.key === 'absoluteOrientation'" class="mt-4" :values="values" />
          <BubbleLevel v-else-if="meta.key === 'accelerometer'" class="mt-4" :values="values" :demo="demo" />

          <div class="mt-4 flex items-center gap-2">
            <UTabs
              v-model="windowMs"
              :items="windows"
              :content="false"
              size="sm"
              :ui="{
                root: 'inline-flex',
                list: 'w-auto rounded-xl border border-muted bg-elevated p-0.5',
                indicator: 'inset-y-0.5 rounded-md',
                trigger: 'min-h-10 rounded-md px-3 py-2 font-mono text-sm tabular-nums',
              }"
              :aria-label="t('sensor.window')"
            />
            <UButton
              type="button"
              color="neutral"
              variant="outline"
              square
              size="md"
              class="ml-auto size-11 justify-center rounded-lg p-0 text-muted hover:text-default"
              :ui="{ leadingIcon: 'size-4' }"
              :icon="paused ? 'i-ph-play' : 'i-ph-pause'"
              :aria-label="paused ? t('common.resume') : t('common.pause')"
              @click="togglePause"
            />
          </div>

          <div class="mt-3">
            <SensorChart
              :samples="windowSamples"
              :window-ms="windowMs"
              :labels="seriesLabels"
              :decimals="meta.decimals"
            />
          </div>
        </div>
      </div>

      <div class="flex min-w-0 flex-col gap-5 md:col-span-2 md:pt-1">
        <PageSection :title="t('sensor.stats')">
          <div>
            <table class="w-full border-collapse text-sm">
              <thead>
                <tr class="border-t border-muted">
                  <th scope="col" class="py-1 text-left">
                    <span class="sr-only">{{ t('sensor.value') }}</span>
                  </th>
                  <th scope="col" class="py-1 text-right text-xs font-normal text-dimmed">
                    {{ t('sensor.min') }}
                  </th>
                  <th scope="col" class="py-1 text-right text-xs font-normal text-dimmed">
                    {{ t('sensor.max') }}
                  </th>
                  <th scope="col" class="py-1 text-right text-xs font-normal text-dimmed">
                    {{ t('sensor.avg') }}
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(label, index) in seriesLabels" :key="label">
                  <th scope="row" class="py-0.5 text-left font-mono font-normal text-default tabular-nums">
                    {{ label }}
                  </th>
                  <td class="py-0.5 text-right font-mono text-default tabular-nums">
                    {{ format(stats[index]?.min) }}
                  </td>
                  <td class="py-0.5 text-right font-mono text-default tabular-nums">
                    {{ format(stats[index]?.max) }}
                  </td>
                  <td class="py-0.5 text-right font-mono text-default tabular-nums">
                    {{ format(stats[index]?.avg) }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </PageSection>

        <PageSection v-if="specs.length > 0" :title="t('sensor.specs')">
          <div>
            <DefRow
              v-for="spec in specs"
              :key="spec.label"
              :label="spec.label"
              :value="spec.value"
              mono
            />
          </div>
        </PageSection>
      </div>
    </div>
  </div>
</template>
