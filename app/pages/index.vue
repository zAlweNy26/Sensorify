<script setup lang="ts">
import type { CameraDevice, CameraResolution } from '@danyalwe/capacitor-camera'
import type { SensorType } from '@danyalwe/capacitor-sensors'
import type { SensorGroup, SensorMeta } from '~/utils/sensors'
import { CameraInfo } from '@danyalwe/capacitor-camera'
import { Sensors } from '@danyalwe/capacitor-sensors'
import { Sound } from '@danyalwe/capacitor-sound'

const { t, locale, n } = useI18n()
const { battery, network, runtime, system } = useDeviceSnapshot()

const status = ref<'loading' | 'ready' | 'error'>('loading')
const errorMessage = ref('')
const availableTypes = ref<SensorType[]>([])
const cameras = ref<CameraDevice[]>([])
const { demoMode } = usePreferences()
const demo = computed(() => demoMode.value || isDemoMode())
const { status: locationStatus } = useLocation()
const locationStatusLabel = computed(() => {
  if (locationStatus.value === 'ready')
    return t('gps.statusReady')
  if (locationStatus.value === 'prompt' || locationStatus.value === 'denied')
    return t('gps.statusPermissionNeeded')
  if (locationStatus.value === 'disabled' || locationStatus.value === 'error')
    return t('gps.statusUnavailable')
  return '—'
})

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

const activeGroup = ref<SensorGroup | 'all'>('all')

const groupOptions = computed(() => [
  {
    value: 'all' as const,
    label: t('home.allGroups'),
    count: availableSensors.value.length,
  },
  ...groups.value.map(entry => ({
    value: entry.group,
    label: t(`groups.${entry.group}`),
    count: entry.sensors.length,
  })),
])

const activeFilter = computed(() =>
  groupOptions.value.some(option => option.value === activeGroup.value)
    ? activeGroup.value
    : 'all',
)

const visibleSensors = computed(() =>
  activeFilter.value === 'all'
    ? availableSensors.value
    : availableSensors.value.filter(sensor => sensor.group === activeFilter.value),
)

function sensorUnit(sensor: SensorMeta): string {
  return sensor.unitKey
    ? t(`units.${sensor.unitKey}`)
    : sensor.unit
}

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
    value: n(data.level, { key: 'compact', maximumFractionDigits: 0 }),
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
    parts.push(`${n(data.wifi.rssi, { key: 'compact', maximumFractionDigits: 0 })} dBm`)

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
    value: n(storagePercent.value, { key: 'compact', maximumFractionDigits: 0 }),
    unit: '%',
    sub: `${formatBytes(runtime.value.usedHDD, locale.value)} / ${formatBytes(system.value.totalHDD, locale.value)}`,
  }
})

const cameraDisplay = computed(() => {
  if (cameras.value.length === 0)
    return { value: '—', unit: '', sub: '' }

  const maxPhoto = cameras.value
    .map(camera => camera.maxPhotoResolution)
    .filter((resolution): resolution is CameraResolution => resolution !== undefined)
    .sort((a, b) => b.width * b.height - a.width * a.height)[0]

  return {
    value: n(cameras.value.length, { key: 'compact', maximumFractionDigits: 0 }),
    unit: '',
    sub: maxPhoto
      ? `${maxPhoto.width} × ${maxPhoto.height} px`
      : '',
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

async function loadCameras() {
  if (demo.value) {
    cameras.value = demoCameraInfos().cameras
    return
  }

  try {
    cameras.value = (await CameraInfo.getInfos()).cameras
  }
  catch {
    cameras.value = []
  }
}

type SoundCardStatus = 'loading' | 'ready' | 'permission-needed' | 'unavailable'

const soundStatus = ref<SoundCardStatus>('loading')

const soundStatusLabel = computed(() => {
  if (soundStatus.value === 'ready')
    return t('sound.statusReady')
  if (soundStatus.value === 'permission-needed')
    return t('sound.statusPermissionNeeded')
  if (soundStatus.value === 'unavailable')
    return t('sound.statusUnavailable')
  return '—'
})

function hasWebMicrophone(): boolean {
  return typeof navigator !== 'undefined' && typeof navigator.mediaDevices?.getUserMedia === 'function'
}

async function loadSoundStatus() {
  if (demo.value) {
    soundStatus.value = 'ready'
    return
  }

  if (getAppPlatform() === 'web' && !hasWebMicrophone()) {
    soundStatus.value = 'unavailable'
    return
  }

  try {
    const { microphone } = await Sound.checkPermissions()
    if (microphone === 'granted')
      soundStatus.value = 'ready'
    else
      soundStatus.value = 'permission-needed'
  }
  catch {
    soundStatus.value = 'unavailable'
  }
}

onMounted(() => {
  loadAvailable()
  loadCameras()
  loadSoundStatus()
})
</script>

<template>
  <div class="flex w-full flex-col gap-5">
    <div class="grid grid-cols-2 overflow-hidden rounded-lg border border-muted bg-elevated">
      <NuxtLink
        to="/battery"
        class="block min-w-0 px-3 py-2.5 transition-colors hover:bg-accented"
      >
        <span class="block truncate text-xs font-medium text-muted sm:text-sm">{{ t('status.battery') }}</span>
        <span class="mt-0.5 flex items-baseline gap-px">
          <span class="font-mono text-lg font-medium tabular-nums text-primary">{{ batteryDisplay.value }}</span>
          <span v-if="batteryDisplay.unit" class="font-mono text-xs tabular-nums text-muted sm:text-sm">{{ batteryDisplay.unit }}</span>
        </span>
        <span class="mt-0.5 flex items-center gap-1 truncate text-xs text-muted">
          <UIcon v-if="batteryDisplay.charging" name="i-ph-lightning-fill" class="size-3 shrink-0 text-app-warn" />
          {{ batteryDisplay.sub || '—' }}
        </span>
      </NuxtLink>
      <NuxtLink
        to="/connection"
        class="block min-w-0 border-l border-muted px-3 py-2.5 transition-colors hover:bg-accented"
      >
        <span class="block truncate text-xs font-medium text-muted sm:text-sm">{{ t('status.network') }}</span>
        <span class="mt-0.5 flex items-baseline gap-px">
          <span class="font-mono text-lg font-medium tabular-nums text-primary">{{ networkDisplay.value }}</span>
          <span v-if="networkDisplay.unit" class="font-mono text-xs tabular-nums text-muted sm:text-sm">{{ networkDisplay.unit }}</span>
        </span>
        <span class="mt-0.5 block truncate text-xs text-muted">{{ networkDisplay.sub || '—' }}</span>
      </NuxtLink>
      <NuxtLink
        to="/system"
        class="block min-w-0 border-t border-muted px-3 py-2.5 transition-colors hover:bg-accented"
      >
        <span class="block truncate text-xs font-medium text-muted sm:text-sm">{{ t('status.storage') }}</span>
        <span class="mt-0.5 flex items-baseline gap-px">
          <span class="font-mono text-lg font-medium tabular-nums text-primary">{{ storageDisplay.value }}</span>
          <span v-if="storageDisplay.unit" class="font-mono text-xs tabular-nums text-muted sm:text-sm">{{ storageDisplay.unit }}</span>
        </span>
        <span class="mt-0.5 block truncate text-xs text-muted">{{ storageDisplay.sub || '—' }}</span>
      </NuxtLink>
      <NuxtLink
        to="/camera"
        class="block min-w-0 border-l border-t border-muted px-3 py-2.5 transition-colors hover:bg-accented"
      >
        <span class="block truncate text-xs font-medium text-muted sm:text-sm">{{ t('camera.title') }}</span>
        <span class="mt-0.5 flex items-baseline gap-px">
          <span class="font-mono text-lg font-medium tabular-nums text-primary">{{ cameraDisplay.value }}</span>
          <span v-if="cameraDisplay.unit" class="font-mono text-xs tabular-nums text-muted sm:text-sm">{{ cameraDisplay.unit }}</span>
        </span>
        <span class="mt-0.5 block truncate text-xs text-muted">{{ cameraDisplay.sub || '—' }}</span>
      </NuxtLink>
      <NuxtLink to="/sound" class="block min-w-0 border-t border-muted px-3 py-2.5 transition-colors hover:bg-accented">
        <span class="block truncate text-xs font-medium text-muted sm:text-sm">{{ t('sound.title') }}</span>
        <span class="mt-0.5 block truncate text-base font-medium text-primary">{{ soundStatusLabel }}</span>
        <span class="mt-0.5 block truncate text-xs text-muted">{{ t('sound.tapToMeasure') }}</span>
      </NuxtLink>
      <NuxtLink to="/gps" class="block min-w-0 border-t border-muted px-3 py-2.5 transition-colors hover:bg-accented">
        <span class="block truncate text-xs font-medium text-muted sm:text-sm">{{ t('status.gps') }}</span>
        <span class="mt-0.5 block truncate text-base font-medium text-primary">{{ locationStatusLabel }}</span>
        <span class="mt-0.5 block truncate text-xs text-muted">{{ t('gps.tapToOpen') }}</span>
      </NuxtLink>
    </div>

    <div class="min-w-0">
      <PageSection :title="t('home.sensors')">
        <template #aside>
          <span class="flex items-center gap-2">
            <span v-if="status === 'ready'" class="text-sm text-muted">
              {{ t('home.availableCount', { available: availableSensors.length, total: sensorCatalog.length }) }}
            </span>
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
          </span>
        </template>

        <div
          v-if="status === 'loading'"
          class="mt-3 grid grid-cols-2 gap-3 xs:grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6"
        >
          <USkeleton v-for="index in 6" :key="index" class="h-32 rounded-lg" />
        </div>

        <StatePanel
          v-else-if="status === 'error'"
          icon="i-ph-warning-circle"
          tone="error"
          :title="t('common.errorTitle')"
          :description="errorMessage"
        >
          <template #action>
            <UButton color="primary" size="sm" class="min-h-11" @click="loadAvailable">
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
            <UButton color="primary" size="sm" class="min-h-11" @click="loadAvailable">
              {{ t('common.retry') }}
            </UButton>
          </template>
        </StatePanel>

        <template v-else>
          <div
            class="mt-3 flex flex-wrap gap-1.5"
            role="group"
            :aria-label="t('home.groupFilter')"
          >
            <UButton
              v-for="option in groupOptions"
              :key="option.value"
              size="sm"
              :color="activeFilter === option.value ? 'primary' : 'neutral'"
              :variant="activeFilter === option.value ? 'solid' : 'outline'"
              :ui="{ base: 'rounded-full min-h-11' }"
              @click="activeGroup = option.value"
            >
              {{ option.label }}
              <span class="font-mono text-xs tabular-nums opacity-70">{{ option.count }}</span>
            </UButton>
          </div>

          <div
            class="mt-3 grid grid-cols-2 gap-3 xs:grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6"
          >
            <NuxtLink
              v-for="sensor in visibleSensors"
              :key="sensor.key"
              :to="`/sensor/${sensor.key}`"
              class="flex flex-col justify-between gap-2 overflow-hidden rounded-lg border border-muted bg-elevated p-3 transition-colors hover:border-primary/50 active:bg-accented"
            >
              <span class="flex items-start justify-between gap-2">
                <span class="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <UIcon :name="sensor.icon" class="size-4" />
                </span>
                <span
                  v-if="sensorUnit(sensor)"
                  class="truncate text-right font-mono text-xs leading-tight tabular-nums text-muted"
                >
                  {{ sensorUnit(sensor) }}
                </span>
              </span>
              <span class="min-h-0 min-w-0">
                <span class="line-clamp-2 text-sm font-medium leading-tight text-highlighted">
                  {{ t(`sensors.${sensor.key}.title`) }}
                </span>
                <span class="mt-1 line-clamp-2 text-xs leading-snug text-muted">
                  {{ t(`sensors.${sensor.key}.description`) }}
                </span>
              </span>
            </NuxtLink>
          </div>

          <div v-if="missingCount > 0" class="mt-4 flex">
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
