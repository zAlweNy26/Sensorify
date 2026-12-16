<script setup lang="ts">
import type { BatteryData, BatteryInfo } from '@danyalwe/capacitor-battery'
import { Battery } from '@danyalwe/capacitor-battery'

const { t, n } = useI18n()
const { unitSystem, demoMode } = usePreferences()
const demo = computed(() => demoMode.value || isDemoMode())

const status = ref<'loading' | 'ready' | 'error'>('loading')
const errorMessage = ref('')
const infos = ref<BatteryInfo>()
const data = ref<BatteryData>()

const level = computed(() => data.value?.level ?? null)

const realLevel = computed(() => {
  const current = data.value?.currentCapacity
  const total = infos.value?.totalCapacity
  if (typeof current !== 'number' || typeof total !== 'number' || !Number.isFinite(current) || !Number.isFinite(total) || total <= 0)
    return null
  return Math.min(100, Math.max(0, (current / total) * 100))
})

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
    text: converted === null
      ? '—'
      : n(converted, { key: 'number', minimumFractionDigits: decimals, maximumFractionDigits: decimals }),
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
    const hourPart = `${n(hours, { key: 'compact', maximumFractionDigits: 0 })} ${t('units.hourShort')}`
    const minutePart = rest > 0
      ? `${n(rest, { key: 'compact', maximumFractionDigits: 0 })} ${t('units.minShort')}`
      : ''
    return `${hourPart} ${minutePart}`.trim()
  }

  return `${n(rest, { key: 'compact', maximumFractionDigits: 0 })} ${t('units.minShort')}`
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
  <div>
    <div v-if="status === 'loading'" class="space-y-2">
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

    <div v-else class="flex flex-col gap-5">
      <div class="min-w-0">
        <div>
          <div class="flex items-end gap-3">
            <div class="flex shrink-0 items-baseline gap-0.5 font-mono text-6xl font-semibold leading-none tabular-nums tracking-wider text-primary">
              {{ $n(level ?? 0, { key: 'compact', maximumFractionDigits: 0 }) }}
              <span class="text-2xl font-medium text-muted">%</span>
            </div>
            <div class="flex min-w-0 flex-col gap-1 pb-2 text-sm">
              <div class="flex items-center gap-1.5 text-muted">
                <UIcon v-if="data?.isCharging" name="i-ph-lightning-fill" class="size-4 shrink-0 text-app-warn" />
                <span>{{ stateLine || '—' }}</span>
              </div>
              <div class="flex items-baseline gap-1.5">
                <span class="text-muted">{{ t('battery.realLevel') }}</span>
                <span v-if="realLevel === null" class="font-mono font-medium text-highlighted">—</span>
                <span v-else class="flex items-baseline gap-0.5">
                  <span class="font-mono font-medium tabular-nums text-highlighted">
                    {{ $n(realLevel, { key: 'compact', maximumFractionDigits: 0 }) }}
                  </span>
                  <span class="text-xs text-muted">%</span>
                </span>
              </div>
            </div>
          </div>

          <MeterTicks
            class="mt-3.5"
            :value="level ?? 0"
            :label="t('battery.level')"
          />
          <div class="mt-1.5 flex justify-between">
            <span class="font-mono text-xs tabular-nums text-dimmed">{{ $n(0, 'compact') }}%</span>
            <span class="font-mono text-xs tabular-nums text-dimmed">{{ $n(100, 'compact') }}%</span>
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
              <span class="font-mono text-xl font-medium tabular-nums text-highlighted">{{ item.text }}</span>
              <span v-if="item.unit" class="text-xs text-muted">{{ item.unit }}</span>
            </div>
          </div>
        </div>
      </div>

      <div class="flex min-w-0 flex-col gap-5">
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
            <DefRow :label="t('battery.designCapacity')" :value="infos?.totalCapacity ? `${$n(infos.totalCapacity, { key: 'compact', maximumFractionDigits: 0 })} mAh` : '—'" mono />
            <DefRow :label="t('battery.currentCapacity')" :value="data?.currentCapacity ? `${$n(data.currentCapacity, { key: 'compact', maximumFractionDigits: 0 })} mAh` : '—'" mono />
            <DefRow :label="t('battery.technology')" :value="infos?.technology" />
          </div>
        </PageSection>
      </div>
    </div>
  </div>
</template>
