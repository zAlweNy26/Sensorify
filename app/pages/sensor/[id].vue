<script setup lang="ts">
const route = useRoute()
const { t, locale, n } = useI18n()
const key = String(route.params.id || '')
const meta = sensorByKey(key)

if (!meta) {
  throw createError({
    statusCode: 404,
    statusMessage: t('sensor.notFound'),
    fatal: true,
  })
}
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
} = useSensorStream(meta.type, meta.key)

const windowMs = ref<number>(chartWindow.value)

const windows = computed(() => [
  { value: 30_000, label: `${n(30, 'compact')} ${t('units.secShort')}` },
  { value: 120_000, label: `${n(2, 'compact')} ${t('units.minShort')}` },
  { value: 300_000, label: `${n(5, 'compact')} ${t('units.minShort')}` },
])

const unit = computed(() => meta.unitKey
  ? t(`units.${meta.unitKey}`)
  : getDisplayUnit(meta.unit, unitSystem.value))
const usesConvertedValues = computed(() => unitSystem.value === 'imperial' && hasUnitConversion(meta.unit))
const displayValues = computed(() => usesConvertedValues.value
  ? values.value.map(value => convertUnitValue(value, meta.unit, unitSystem.value))
  : values.value)
const displaySamples = computed(() => usesConvertedValues.value
  ? samples.value.map(sample => ({
      ...sample,
      values: sample.values.map(value => convertUnitValue(value, meta.unit, unitSystem.value)),
    }))
  : samples.value)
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

const readoutText = computed(() =>
  readout.value !== null && Number.isFinite(readout.value)
    ? n(readout.value, { key: 'number', minimumFractionDigits: meta.decimals, maximumFractionDigits: meta.decimals })
    : '—',
)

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

const windowSamples = computed(() => {
  const all = displaySamples.value
  const end = all.at(-1)?.t ?? Date.now()
  return all.filter(sample => sample.t >= end - windowMs.value)
})

const stats = computed(() => seriesLabels.value.map((_, index) => seriesStats(windowSamples.value, index)))

function formatStat(value: number | undefined): string {
  if (value === undefined || !Number.isFinite(value))
    return '—'
  return n(value, { key: 'number', minimumFractionDigits: meta.decimals, maximumFractionDigits: meta.decimals })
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

const unavailable = computed(() => status.value === 'unavailable')
const denied = computed(() => status.value === 'denied')
const failed = computed(() => status.value === 'error')
</script>

<template>
  <div>
    <div class="flex items-center justify-between">
      <span class="text-sm font-medium text-muted">{{ t(`groups.${meta.group}`) }}</span>
      <div class="flex items-center gap-2">
        <UBadge
          v-if="demo"
          color="neutral"
          variant="outline"
          size="md"
          icon="i-ph-flask"
          class="rounded-full font-medium text-app-warn ring-muted"
        >
          {{ t('sensor.preview') }}
        </UBadge>
        <span class="flex items-center gap-1.5 text-sm font-medium" :class="statusClass" role="status" aria-live="polite">
          {{ statusLabel }}
        </span>
      </div>
    </div>

    <StatePanel
      v-if="unavailable"
      icon="i-ph-device-mobile"
      :title="t('sensor.unavailable')"
      :description="t('sensor.unavailableHint')"
    >
      <template #action>
        <UButton to="/missing" color="primary" size="sm" class="min-h-11">
          {{ t('missing.title') }}
        </UButton>
      </template>
    </StatePanel>

    <StatePanel
      v-else-if="denied"
      icon="i-ph-lock"
      tone="warning"
      :title="t('common.permissionDenied')"
      :description="t('common.permissionHint')"
    >
      <template #action>
        <UButton color="primary" size="sm" class="min-h-11" @click="retry">
          {{ t('common.retry') }}
        </UButton>
      </template>
    </StatePanel>

    <StatePanel
      v-else-if="failed"
      icon="i-ph-warning-circle"
      tone="error"
      :title="t('common.errorTitle')"
      :description="error ?? undefined"
    >
      <template #action>
        <UButton color="primary" size="sm" class="min-h-11" @click="retry">
          {{ t('common.retry') }}
        </UButton>
      </template>
    </StatePanel>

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
                class="font-mono text-6xl font-semibold leading-none tabular-nums tracking-tighter"
                :class="status === 'live' ? 'text-primary' : 'text-highlighted'"
              >{{ readoutText }}</span>
              <USkeleton v-else class="h-15 w-36 rounded-md" />
              <span v-if="unit" class="pb-2 font-mono text-base tabular-nums text-muted">{{ unit }}</span>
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
                {{ displayValues[index] !== undefined && Number.isFinite(displayValues[index]) ? $n(displayValues[index], { key: 'number', minimumFractionDigits: meta.decimals, maximumFractionDigits: meta.decimals }) : '—' }}
              </div>
            </div>
          </div>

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
                trigger: 'min-h-11 font-mono rounded-md px-3 py-2 text-sm tabular-nums',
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
              :samples="displaySamples"
              :window-ms="windowMs"
              :labels="seriesLabels"
              :unit="unit"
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
                  <th scope="row" class="py-0.5 text-left font-mono font-normal tabular-nums text-default">
                    {{ label }}
                  </th>
                  <td class="py-0.5 text-right font-mono tabular-nums text-default">
                    {{ formatStat(stats[index]?.min) }}
                  </td>
                  <td class="py-0.5 text-right font-mono tabular-nums text-default">
                    {{ formatStat(stats[index]?.max) }}
                  </td>
                  <td class="py-0.5 text-right font-mono tabular-nums text-default">
                    {{ formatStat(stats[index]?.avg) }}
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
