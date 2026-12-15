<script setup lang="ts">
import type { BatteryData, BatteryInfo } from '@danyalwe/capacitor-battery'
import { Battery } from '@danyalwe/capacitor-battery'

const { t, locale } = useI18n()
const { unitSystem, demoMode } = usePreferences()
const demo = computed(() => demoMode.value || isDemoMode())

const status = ref<'loading' | 'ready' | 'error'>('loading')
const errorMessage = ref('')
const infos = ref<BatteryInfo>()
const data = ref<BatteryData>()

const level = computed(() => data.value?.level ?? null)

const stateLine = computed(() => {
  const battery = data.value
  if (!battery)
    return ''

  const label = battery.status
    ? batteryStateLabel(battery.status)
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
  const converted = value !== undefined && Number.isFinite(value)
    ? convertUnitValue(value, unit, unitSystem.value)
    : null
  return {
    text: formatNumber(converted, locale.value, decimals),
    unit: converted === null
      ? ''
      : getDisplayUnit(unit, unitSystem.value),
  }
}

function formatMinutes(minutes?: number): string | null {
  if (!minutes || minutes <= 0 || !Number.isFinite(minutes))
    return null

  const hours = Math.floor(minutes / 60)
  const rest = Math.round(minutes % 60)

  if (hours > 0) {
    const hourPart = `${formatCompactNumber(hours, locale.value, 0)} ${t('units.hourShort')}`
    const minutePart = rest > 0
      ? `${formatCompactNumber(rest, locale.value, 0)} ${t('units.minShort')}`
      : ''
    return `${hourPart} ${minutePart}`.trim()
  }

  return `${formatCompactNumber(rest, locale.value, 0)} ${t('units.minShort')}`
}

function batteryStateLabel(value: string): string {
  const key = `battery.state.${value.toLowerCase()}`
  const translated = t(key)
  return translated === key
    ? value.replaceAll('_', ' ')
    : translated
}

function batteryHealthLabel(value: string): string {
  const key = `battery.health.${value.toLowerCase()}`
  const translated = t(key)
  return translated === key
    ? value.replaceAll('_', ' ')
    : translated
}

function chargeModeLabel(value: string): string {
  const key = `battery.mode.${value.toLowerCase()}`
  const translated = t(key)
  return translated === key
    ? value
    : translated
}

async function load() {
  status.value = 'loading'
  errorMessage.value = ''

  try {
    if (demo.value) {
      infos.value = demoBatteryInfos()
      data.value = demoBatteryData()
      status.value = 'ready'
      return
    }

    infos.value = await Battery.getInfos()
    await Battery.addListener('batteryChange', (next) => {
      data.value = next
    })
    await Battery.start()
    status.value = 'ready'
  }
  catch (cause) {
    status.value = 'error'
    errorMessage.value = cause instanceof Error
      ? cause.message
      : String(cause)
  }
}

onMounted(load)

onBeforeUnmount(() => {
  if (demo.value)
    return

  Battery.stop().catch(() => {})
  Battery.removeAllListeners().catch(() => {})
})
</script>

<template>
  <div class="mx-auto w-full max-w-5xl pb-6">
    <div v-if="status === 'loading'" class="space-y-2 px-4 pt-4">
      <USkeleton class="h-14 w-32" />
      <USkeleton class="h-6 w-full" />
      <USkeleton class="h-24 w-full" />
    </div>

    <StatePanel
      v-else-if="status === 'error'"
      icon="i-ph-warning-circle"
      tone="error"
      :title="t('common.errorTitle')"
      :description="errorMessage"
    >
      <template #action>
        <UButton color="primary" size="sm" @click="load">
          {{ t('common.retry') }}
        </UButton>
      </template>
    </StatePanel>

    <StatePanel
      v-else-if="infos && infos.hasBattery === false"
      icon="i-ph-battery-empty"
      :title="t('battery.noBattery')"
      :description="t('battery.noBatteryHint')"
    />

    <div v-else class="grid grid-cols-1 items-start gap-x-4 gap-y-5 md:grid-cols-2">
      <div class="min-w-0">
        <div class="px-4 pt-3">
          <div class="flex items-end gap-3">
            <div class="flex items-baseline gap-0.5 font-mono text-6xl font-semibold leading-none tabular-nums tracking-tighter text-primary">
              {{ formatCompactNumber(level ?? 0, locale, 0) }}
              <span class="text-2xl font-medium tracking-tight text-muted">%</span>
            </div>
            <div class="flex items-center gap-1.5 pb-2 text-sm text-muted">
              <UIcon
                v-if="data?.isCharging"
                name="i-ph-lightning-fill"
                class="size-4 text-app-warn"
              />
              <span>{{ stateLine || '—' }}</span>
            </div>
          </div>

          <MeterTicks
            class="mt-3.5"
            :value="level ?? 0"
            :label="t('battery.level')"
          />
          <div class="mt-1.5 flex justify-between">
            <span class="font-mono text-xs tabular-nums text-dimmed">{{ formatCompactNumber(0, locale, 0) }}%</span>
            <span class="font-mono text-xs tabular-nums text-dimmed">{{ formatCompactNumber(100, locale, 0) }}%</span>
          </div>
        </div>

        <div class="mx-4 mt-3.5 grid grid-cols-2 overflow-hidden rounded-xl border border-muted bg-elevated">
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
              <span class="font-mono text-xl font-medium tabular-nums text-highlighted">{{ item.text }}</span>
              <span v-if="item.unit" class="text-xs text-muted">{{ item.unit }}</span>
            </div>
          </div>
        </div>
      </div>

      <div class="flex min-w-0 flex-col gap-5 md:pt-3">
        <PageSection :title="t('battery.status')">
          <div>
            <DefRow :label="t('battery.healthLabel')" :value="data?.health ? batteryHealthLabel(data.health) : '—'" />
            <DefRow :label="t('battery.stateLabel')" :value="data?.status ? batteryStateLabel(data.status) : '—'" />
            <DefRow :label="t('battery.chargeMode')" :value="data?.chargeMode ? chargeModeLabel(data.chargeMode) : '—'" />
            <DefRow :label="t('battery.chargingTime')" :value="formatMinutes(data?.chargingTime) ?? '—'" mono />
            <DefRow :label="t('battery.dischargingTime')" :value="formatMinutes(data?.dischargingTime) ?? '—'" mono />
          </div>
        </PageSection>

        <PageSection :title="t('battery.batteryInfo')">
          <div>
            <DefRow :label="t('battery.designCapacity')" :value="infos?.totalCapacity ? `${formatCompactNumber(infos.totalCapacity, locale, 0)} mAh` : '—'" mono />
            <DefRow :label="t('battery.currentCapacity')" :value="data?.currentCapacity ? `${formatCompactNumber(data.currentCapacity, locale, 0)} mAh` : '—'" mono />
            <DefRow :label="t('battery.technology')" :value="cleanValue(infos?.technology)" />
          </div>
        </PageSection>
      </div>
    </div>
  </div>
</template>
