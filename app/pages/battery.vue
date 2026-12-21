<script setup lang="ts">
definePageMeta({ titleKey: 'battery.title', parent: '/' })

const { t, n, locale } = useI18n()
const { unitSystem } = usePreferences()
const { infos, data, status, errorMessage, reload } = useBattery()

const level = computed(() => data.value?.level ?? null)

const realLevel = computed(() => {
  const current = data.value?.currentCapacity
  const total = infos.value?.totalCapacity
  if (!isFiniteNumber(current) || !isFiniteNumber(total) || total <= 0)
    return null
  return clampPercent((current / total) * 100)
})

const stateLine = computed(() => {
  const battery = data.value
  if (!battery)
    return ''

  const label = battery.status
    ? batteryLabel('state', battery.status)
    : battery.isCharging
      ? t('battery.charging')
      : t('battery.discharging')

  const minutes = battery.isCharging ? battery.chargingTime : battery.dischargingTime
  const time = formatMinutes(minutes)
  if (!time)
    return label

  return `${label} · ${battery.isCharging
    ? t('battery.timeToFull', { time })
    : t('battery.timeToEmpty', { time })}`
})

const metrics = computed(() => [
  {
    label: t('battery.temperature'),
    ...metric(data.value?.temperature, 1, '°C'),
  },
  {
    label: t('battery.voltage'),
    ...metric(data.value?.voltage, 2, 'V'),
  },
  {
    label: t('battery.current'),
    ...metric(data.value?.amperage, 2, 'A'),
  },
  {
    label: t('battery.power'),
    ...metric(data.value?.wattage, 2, 'W'),
  },
])

function metric(value: number | undefined, decimals: number, unit: string) {
  if (!isFiniteNumber(value))
    return { text: '—', unit: '' }

  return {
    text: formatFixed(convertUnitValue(value, unit, unitSystem.value), locale.value, decimals),
    unit: getDisplayUnit(unit, unitSystem.value),
  }
}

function formatMinutes(minutes?: number): string | null {
  if (!minutes || minutes <= 0 || !Number.isFinite(minutes))
    return null

  const hours = Math.floor(minutes / 60)
  const rest = Math.round(minutes % 60)

  if (hours > 0) {
    const hourPart = `${n(hours, 'integer')} ${t('units.hourShort')}`
    const minutePart = rest > 0
      ? `${n(rest, 'integer')} ${t('units.minShort')}`
      : ''
    return `${hourPart} ${minutePart}`.trim()
  }

  return `${n(rest, 'integer')} ${t('units.minShort')}`
}

function batteryLabel(group: 'state' | 'health' | 'mode', value?: string): string | undefined {
  return value && t(`battery.${group}.${value.toLowerCase()}`, value.replaceAll('_', ' '))
}

function capacity(value?: number): string | undefined {
  return value
    ? `${n(value, 'integer')} mAh`
    : undefined
}

function shareReading(): ShareReading {
  return {
    value: n(level.value ?? 0, 'integer'),
    unit: '%',
    rows: [
      {
        label: t('battery.stateLabel'),
        value: batteryLabel('state', data.value?.status),
      },
      ...metrics.value.map(({ label, text, unit }) => ({
        label,
        value: `${text} ${unit}`.trim(),
      })),
      {
        label: t('battery.healthLabel'),
        value: batteryLabel('health', data.value?.health),
      },
    ],
  }
}
</script>

<template>
  <PageState :status="status" :error="errorMessage" @retry="reload">
    <template #loading>
      <div class="space-y-2">
        <USkeleton class="h-14 w-32" />
        <USkeleton class="h-6 w-full" />
        <USkeleton class="h-24 w-full" />
      </div>
    </template>

    <StatePanel
      v-if="infos?.hasBattery === false"
      icon="i-ph-battery-empty"
      :title="t('battery.noBattery')"
      :description="t('battery.noBatteryHint')"
    />

    <div v-else class="flex flex-col gap-5">
      <div class="min-w-0">
        <div>
          <div class="flex items-end gap-3">
            <div class="flex shrink-0 items-baseline gap-0.5 pt-3 font-mono text-6xl leading-none font-semibold tracking-tighter text-primary tabular-nums">
              {{ $n(level ?? 0, 'integer') }}
              <span class="text-2xl font-medium text-muted">%</span>
            </div>
            <div class="flex items-baseline gap-1.5">
              <span class="text-muted">{{ t('battery.realLevel') }}</span>
              <span v-if="realLevel === null" class="font-mono font-medium text-highlighted">—</span>
              <span v-else class="flex items-baseline gap-0.5">
                <span class="font-mono font-medium text-highlighted tabular-nums">
                  {{ $n(realLevel, 'integer') }}
                </span>
                <span class="text-xs text-muted">%</span>
              </span>
            </div>
            <ShareButton
              class="ml-auto self-start"
              :title="t('battery.title')"
              :reading="shareReading"
              :disabled="level === null"
            />
          </div>

          <div class="my-2 flex items-center gap-1.5 text-muted">
            <UIcon v-if="data?.isCharging" name="i-ph-lightning-fill" class="size-4 shrink-0 text-app-warn" />
            <span>{{ stateLine || '—' }}</span>
          </div>

          <MeterTicks
            :value="level ?? 0"
            :label="t('battery.level')"
          />
          <div class="mt-1.5 flex justify-between">
            <span class="font-mono text-xs text-dimmed tabular-nums">{{ $n(0, 'compact') }}%</span>
            <span class="font-mono text-xs text-dimmed tabular-nums">{{ $n(100, 'compact') }}%</span>
          </div>
        </div>

        <div class="mt-3.5 grid grid-cols-2 overflow-hidden rounded-xl border border-muted bg-elevated">
          <div
            v-for="(item, index) in metrics"
            :key="item.label"
            class="px-3.5 py-3"
            :class="[
              index % 2 === 0 ? 'border-r border-muted' : '',
              index >= 2 ? 'border-t border-muted' : '',
            ]"
          >
            <div class="text-xs font-medium text-muted">
              {{ item.label }}
            </div>
            <div class="mt-0.5 flex items-baseline gap-1">
              <span class="font-mono text-xl font-medium text-highlighted tabular-nums">{{ item.text }}</span>
              <span v-if="item.unit" class="text-xs text-muted">{{ item.unit }}</span>
            </div>
          </div>
        </div>
      </div>

      <div class="flex min-w-0 flex-col gap-5">
        <PageSection :title="t('battery.status')">
          <div>
            <DefRow :label="t('battery.healthLabel')" :value="batteryLabel('health', data?.health)" />
            <DefRow :label="t('battery.stateLabel')" :value="batteryLabel('state', data?.status)" />
            <DefRow :label="t('battery.chargeMode')" :value="batteryLabel('mode', data?.chargeMode)" />
          </div>
        </PageSection>

        <PageSection :title="t('battery.batteryInfo')">
          <div>
            <DefRow :label="t('battery.designCapacity')" :value="capacity(infos?.totalCapacity)" mono />
            <DefRow :label="t('battery.currentCapacity')" :value="capacity(data?.currentCapacity)" mono />
            <DefRow :label="t('battery.technology')" :value="infos?.technology" />
          </div>
        </PageSection>
      </div>
    </div>
  </PageState>
</template>
