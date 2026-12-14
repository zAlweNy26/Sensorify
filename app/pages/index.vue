<script setup lang="ts">
import type { SensorType } from '@danyalwe/capacitor-sensors'
import { Sensors } from '@danyalwe/capacitor-sensors'

const { t, locale } = useI18n()
const { battery, network, runtime, system } = useDeviceSnapshot()

const status = ref<'loading' | 'ready' | 'error'>('loading')
const errorMessage = ref('')
const availableTypes = ref<SensorType[]>([])
const demo = isDemoMode()

const availableSensors = computed(() => {
  const types = new Set(availableTypes.value)
  return sensorCatalog.filter(sensor => types.has(sensor.type))
})

const groups = computed(() =>
  sensorGroups
    .map(group => ({
      group,
      sensors: availableSensors.value.filter(sensor => sensor.group === group),
    }))
    .filter(entry => entry.sensors.length > 0),
)

const missingCount = computed(() => sensorCatalog.length - availableSensors.value.length)

const batteryDisplay = computed(() => {
  const data = battery.value
  if (!data)
    return { value: '—', unit: '', sub: '' }

  const state = data.isCharging
    ? (data.level >= 100
        ? t('battery.full')
        : t('battery.charging'))
    : t('battery.discharging')

  return {
    value: formatCompactNumber(data.level, locale.value, 0),
    unit: '%',
    sub: state,
    charging: data.isCharging,
  }
})

const networkDisplay = computed(() => {
  const data = network.value?.network
  if (!data)
    return { value: '—', unit: '', sub: '' }

  const value = data.type === 'none'
    ? t('connection.offline')
    : connectionTypeLabel(data.type)
  const parts: string[] = []

  if (data.wifi?.rssi !== undefined)
    parts.push(`${formatCompactNumber(data.wifi.rssi, locale.value, 0)} dBm`)

  if (data.wifi?.frequency !== undefined)
    parts.push(formatFrequency(data.wifi.frequency * 1e6, locale.value))

  if (parts.length === 0) {
    parts.push(data.online
      ? t('connection.online')
      : t('connection.offline'))
  }

  return {
    value,
    unit: '',
    sub: parts.join(' · '),
  }
})

const storagePercent = computed(() => {
  if (!runtime.value || !system.value?.totalHDD)
    return null

  return (runtime.value.usedHDD / system.value.totalHDD) * 100
})

const storageDisplay = computed(() => {
  if (storagePercent.value === null || !runtime.value || !system.value)
    return { value: '—', unit: '', sub: '' }

  return {
    value: formatCompactNumber(storagePercent.value, locale.value, 0),
    unit: '%',
    sub: `${formatBytes(runtime.value.usedHDD, locale.value)} / ${formatBytes(system.value.totalHDD, locale.value)}`,
  }
})

function connectionTypeLabel(type: string): string {
  const key = `connection.type.${type}`
  const translated = t(key)
  return translated === key
    ? type
    : translated
}

async function loadAvailable() {
  status.value = 'loading'
  errorMessage.value = ''

  if (demo) {
    availableTypes.value = demoAvailableTypes()
    status.value = 'ready'
    return
  }

  try {
    const data = await Sensors.getAvailableSensors()
    availableTypes.value = data.sensors
    status.value = 'ready'
  }
  catch (cause) {
    status.value = 'error'
    errorMessage.value = cause instanceof Error
      ? cause.message
      : String(cause)
  }
}

onMounted(loadAvailable)
</script>

<template>
  <div class="pb-6">
    <div class="px-4 pt-4">
      <div class="grid grid-cols-3 overflow-hidden rounded-xl border border-muted bg-elevated">
        <NuxtLink
          to="/battery"
          class="block px-3 py-2.5 transition-colors hover:bg-muted"
        >
          <span class="block text-[10.5px] font-medium text-muted">{{ t('status.battery') }}</span>
          <span class="mt-0.5 flex items-baseline gap-px">
            <span class="num text-[17px] font-medium text-highlighted">{{ batteryDisplay.value }}</span>
            <span v-if="batteryDisplay.unit" class="num text-[11px] text-muted">{{ batteryDisplay.unit }}</span>
          </span>
          <span class="mt-0.5 flex items-center gap-1 truncate text-[10.5px] text-muted">
            <UIcon v-if="batteryDisplay.charging" name="i-ph-lightning-fill" class="size-3 text-[var(--app-warn)]" />
            {{ batteryDisplay.sub || '—' }}
          </span>
        </NuxtLink>
        <NuxtLink
          to="/connection"
          class="block border-l border-muted px-3 py-2.5 transition-colors hover:bg-muted"
        >
          <span class="block text-[10.5px] font-medium text-muted">{{ t('status.network') }}</span>
          <span class="mt-0.5 block truncate">
            <span class="num text-[17px] font-medium text-highlighted">{{ networkDisplay.value }}</span>
          </span>
          <span class="mt-0.5 block truncate text-[10.5px] text-muted">{{ networkDisplay.sub || '—' }}</span>
        </NuxtLink>
        <NuxtLink
          to="/system"
          class="block border-l border-muted px-3 py-2.5 transition-colors hover:bg-muted"
        >
          <span class="block text-[10.5px] font-medium text-muted">{{ t('status.storage') }}</span>
          <span class="mt-0.5 flex items-baseline gap-px">
            <span class="num text-[17px] font-medium text-highlighted">{{ storageDisplay.value }}</span>
            <span v-if="storageDisplay.unit" class="num text-[11px] text-muted">{{ storageDisplay.unit }}</span>
          </span>
          <span class="mt-0.5 block truncate text-[10.5px] text-muted">{{ storageDisplay.sub || '—' }}</span>
        </NuxtLink>
      </div>
    </div>

    <PageSection
      :title="t('home.sensors')"
      :aside="status === 'ready' ? t('home.availableCount', { available: availableSensors.length, total: sensorCatalog.length }) : undefined"
    >
      <div v-if="demo" class="px-4 pb-1">
        <UBadge
          color="neutral"
          variant="outline"
          size="sm"
          icon="i-ph-flask"
          class="rounded-full px-2 py-0.5 text-[10.5px] font-medium text-[var(--app-warn)] ring-muted"
          :ui="{ leadingIcon: 'size-3' }"
        >
          {{ t('sensor.preview') }}
        </UBadge>
      </div>

      <div v-if="status === 'loading'" class="pt-1">
        <div v-for="index in 4" :key="index" class="flex items-center gap-3 px-4 py-2.5">
          <USkeleton class="size-[34px] rounded-[9px]" />
          <div class="flex-1 space-y-1.5">
            <USkeleton class="h-3.5 w-1/3" />
            <USkeleton class="h-2.5 w-2/3" />
          </div>
        </div>
      </div>

      <StatePanel
        v-else-if="status === 'error'"
        icon="i-ph-warning-circle"
        tone="error"
        :title="t('common.errorTitle')"
        :description="errorMessage"
      >
        <template #action>
          <UButton color="neutral" variant="outline" size="sm" @click="loadAvailable">
            {{ t('common.retry') }}
          </UButton>
        </template>
      </StatePanel>

      <StatePanel
        v-else-if="availableSensors.length === 0"
        icon="i-ph-device-mobile"
        :title="t('home.noSensors')"
        :description="t('home.noSensorsHint')"
      >
        <template #action>
          <UButton color="neutral" variant="outline" size="sm" @click="loadAvailable">
            {{ t('common.retry') }}
          </UButton>
        </template>
      </StatePanel>

      <template v-else>
        <div v-for="group in groups" :key="group.group">
          <div class="mt-3 flex items-center gap-2.5 px-4">
            <span class="text-[11px] font-medium text-muted">{{ t(`groups.${group.group}`) }}</span>
            <span class="h-px flex-1 bg-border" />
          </div>
          <div>
            <NuxtLink
              v-for="sensor in group.sensors"
              :key="sensor.key"
              :to="`/sensor/${sensor.key}`"
              class="flex min-h-[56px] items-center gap-3 border-b border-muted px-4 transition-colors last:border-b-0 hover:bg-elevated"
            >
              <span class="flex size-[34px] shrink-0 items-center justify-center rounded-[9px] bg-accented text-muted">
                <UIcon :name="sensor.icon" class="size-[17px]" />
              </span>
              <span class="min-w-0 flex-1">
                <span class="block truncate text-[14.5px] font-medium tracking-[-0.004em] text-highlighted">
                  {{ t(`sensors.${sensor.key}.title`) }}
                </span>
                <span class="mt-0.5 block truncate text-[11.5px] text-muted">
                  {{ t(`sensors.${sensor.key}.description`) }}
                </span>
              </span>
              <UIcon name="i-ph-caret-right" class="size-4 shrink-0 text-dimmed" />
            </NuxtLink>
          </div>
        </div>

        <div v-if="missingCount > 0" class="px-4 pt-3">
          <NuxtLink
            to="/missing"
            class="inline-flex items-center gap-1.5 text-[12px] text-muted transition-colors hover:text-default"
          >
            <UIcon name="i-ph-warning-circle" class="size-4" />
            {{ t('home.unavailableCount', { count: missingCount }) }}
          </NuxtLink>
        </div>
      </template>
    </PageSection>
  </div>
</template>
