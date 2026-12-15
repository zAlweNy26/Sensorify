<script setup lang="ts">
import type { SensorType } from '@danyalwe/capacitor-sensors'
import { Sensors } from '@danyalwe/capacitor-sensors'

const { t, locale } = useI18n()
const { battery, network, runtime, system } = useDeviceSnapshot()

const status = ref<'loading' | 'ready' | 'error'>('loading')
const errorMessage = ref('')
const availableTypes = ref<SensorType[]>([])
const { demoMode } = usePreferences()
const demo = computed(() => demoMode.value || isDemoMode())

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

  if (demo.value) {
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
  <div class="mx-auto grid w-full lg:max-w-5xl grid-cols-1 items-center gap-x-4 gap-y-5 pb-6 md:grid-cols-2 md:pt-4">
    <div class="min-w-0 px-4 pt-4 col-span-2 md:pt-0">
      <div class="grid grid-cols-3 overflow-hidden rounded-lg border border-primary/20 bg-primary/5">
        <NuxtLink
          to="/battery"
          class="block px-3 py-2.5 transition-colors hover:bg-primary/10"
        >
          <span class="block text-xs font-medium text-muted">{{ t('status.battery') }}</span>
          <span class="mt-0.5 flex items-baseline gap-px">
            <span class="font-mono text-xl font-medium tabular-nums text-primary">{{ batteryDisplay.value }}</span>
            <span v-if="batteryDisplay.unit" class="font-mono text-sm tabular-nums text-muted">{{ batteryDisplay.unit }}</span>
          </span>
          <span class="mt-0.5 flex items-center gap-1 truncate text-xs text-muted">
            <UIcon v-if="batteryDisplay.charging" name="i-ph-lightning-fill" class="size-3 text-app-warn" />
            {{ batteryDisplay.sub || '—' }}
          </span>
        </NuxtLink>
        <NuxtLink
          to="/connection"
          class="block border-l border-primary/15 px-3 py-2.5 transition-colors hover:bg-primary/10"
        >
          <span class="block text-xs font-medium text-muted">{{ t('status.network') }}</span>
          <span class="mt-0.5 block truncate">
            <span class="font-mono text-xl font-medium tabular-nums text-primary">{{ networkDisplay.value }}</span>
          </span>
          <span class="mt-0.5 block truncate text-xs text-muted">{{ networkDisplay.sub || '—' }}</span>
        </NuxtLink>
        <NuxtLink
          to="/system"
          class="block border-l border-primary/15 px-3 py-2.5 transition-colors hover:bg-primary/10"
        >
          <span class="block text-xs font-medium text-muted">{{ t('status.storage') }}</span>
          <span class="mt-0.5 flex items-baseline gap-px">
            <span class="font-mono text-xl font-medium tabular-nums text-primary">{{ storageDisplay.value }}</span>
            <span v-if="storageDisplay.unit" class="font-mono text-sm tabular-nums text-muted">{{ storageDisplay.unit }}</span>
          </span>
          <span class="mt-0.5 block truncate text-xs text-muted">{{ storageDisplay.sub || '—' }}</span>
        </NuxtLink>
      </div>
    </div>

    <div class="min-w-0 md:col-span-2">
      <PageSection
        :title="t('home.sensors')"
        :aside="status === 'ready' ? t('home.availableCount', { available: availableSensors.length, total: sensorCatalog.length }) : undefined"
      >
        <div v-if="demo" class="px-4 pb-1">
          <UBadge
            color="neutral"
            variant="outline"
            size="md"
            icon="i-ph-flask"
            class="rounded-full font-medium text-app-warn ring-muted"
          >
            {{ t('sensor.preview') }}
          </UBadge>
        </div>

        <div v-if="status === 'loading'" class="pt-1">
          <div v-for="index in 4" :key="index" class="flex items-center gap-3 px-4 py-2.5">
            <USkeleton class="size-9 rounded-lg" />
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
            <UButton color="primary" size="sm" @click="loadAvailable">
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
            <UButton color="primary" size="sm" @click="loadAvailable">
              {{ t('common.retry') }}
            </UButton>
          </template>
        </StatePanel>

        <template v-else>
          <div v-for="group in groups" :key="group.group">
            <div class="mt-3 flex items-center gap-2.5 px-4">
              <span class="text-sm font-medium text-muted">{{ t(`groups.${group.group}`) }}</span>
              <span class="h-px flex-1 bg-border" />
            </div>
            <div>
              <NuxtLink
                v-for="sensor in group.sensors"
                :key="sensor.key"
                :to="`/sensor/${sensor.key}`"
                class="flex min-h-14 items-center gap-3 border-b border-muted px-4 transition-colors last:border-b-0 hover:bg-elevated"
              >
                <span class="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <UIcon :name="sensor.icon" class="size-4" />
                </span>
                <span class="min-w-0 flex-1">
                  <span class="block truncate text-base font-medium text-highlighted">
                    {{ t(`sensors.${sensor.key}.title`) }}
                  </span>
                  <span class="mt-0.5 line-clamp-2 text-sm text-muted">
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
              class="inline-flex items-center gap-1.5 text-sm text-muted transition-colors hover:text-primary"
            >
              <UIcon name="i-ph-warning-circle" class="size-4" />
              {{ t('home.unavailableCount', { count: missingCount }) }}
            </NuxtLink>
          </div>
        </template>
      </PageSection>
    </div>
  </div>
</template>
