<script setup lang="ts">
import type { CameraResolution } from '@danyalwe/capacitor-camera'
import type { SensorGroup, SensorMeta } from '~/utils/sensors'
import { Sound } from '@danyalwe/capacitor-sound'

type SoundCardStatus = 'loading' | 'ready' | 'permission-needed' | 'unavailable'

interface TileReading {
  value: string
  unit?: string
  detail?: string
  icon?: string
}

definePageMeta({ titleKey: 'app.name' })

const { t, locale, n } = useI18n()
const { demo } = usePreferences()
const { data: battery } = useBattery()
const { data: connection } = useConnection()
const { usage } = useSystem()
const { cameras } = useCameras()
const { available, missing, status, errorMessage, reload } = useSensorCatalog()
const { status: locationStatus } = useLocation()

const NO_READING: TileReading = { value: '—' }

const locationStatusLabel = computed(() => {
  if (locationStatus.value === 'ready')
    return t('gps.statusReady')
  if (locationStatus.value === 'prompt' || locationStatus.value === 'denied')
    return t('gps.statusPermissionNeeded')
  if (locationStatus.value === 'disabled' || locationStatus.value === 'error')
    return t('gps.statusUnavailable')
  return '—'
})

const activeGroup = ref<SensorGroup | 'all'>('all')

function sensorsIn(group: SensorGroup | 'all'): SensorMeta[] {
  return group === 'all'
    ? available.value
    : available.value.filter(sensor => sensor.group === group)
}

const groupOptions = computed(() => (['all', ...sensorGroups] as const)
  .filter(group => sensorsIn(group).length > 0)
  .map(group => ({
    value: group,
    label: group === 'all'
      ? t('home.allGroups')
      : t(`groups.${group}`),
  })))

const activeFilter = computed(() => sensorsIn(activeGroup.value).length > 0
  ? activeGroup.value
  : 'all')

function sensorUnit(sensor: SensorMeta): string {
  return sensor.unitKey
    ? t(`units.${sensor.unitKey}`)
    : sensor.unit
}

const batteryReading = computed<TileReading>(() => {
  const data = battery.value
  if (!data)
    return NO_READING

  const chargingLabel = data.level >= 100
    ? t('battery.full')
    : t('battery.charging')

  return {
    value: n(data.level, 'integer'),
    unit: '%',
    detail: data.isCharging
      ? chargingLabel
      : t('battery.discharging'),
    icon: data.isCharging
      ? 'i-ph-lightning-fill'
      : undefined,
  }
})

const networkReading = computed<TileReading>(() => {
  const data = connection.value.network
  if (!data)
    return NO_READING

  const details: string[] = []

  if (data.wifi?.rssi !== undefined)
    details.push(`${n(data.wifi.rssi, 'integer')} dBm`)

  if (data.wifi?.frequency !== undefined)
    details.push(formatFrequency(data.wifi.frequency * 1e6, locale.value))

  if (details.length === 0) {
    details.push(data.online
      ? t('connection.online')
      : t('connection.offline'))
  }

  return {
    value: data.type === 'none'
      ? t('connection.offline')
      : t(`connection.type.${data.type}`, data.type),
    detail: details.join(' · '),
  }
})

const storageReading = computed<TileReading>(() => {
  const { used, total, percent } = usage.value.storage
  if (percent === null)
    return NO_READING

  return {
    value: n(percent, 'integer'),
    unit: '%',
    detail: `${formatBytes(used, locale.value)} / ${formatBytes(total, locale.value)}`,
  }
})

const cameraReading = computed<TileReading>(() => {
  if (cameras.value.length === 0)
    return NO_READING

  const maxPhoto = cameras.value
    .map(camera => camera.maxPhotoResolution)
    .filter((resolution): resolution is CameraResolution => resolution !== undefined)
    .sort((a, b) => b.width * b.height - a.width * a.height)[0]

  return {
    value: n(cameras.value.length, 'integer'),
    detail: maxPhoto && `${maxPhoto.width} × ${maxPhoto.height} px`,
  }
})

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

const tiles = computed(() => [
  {
    to: '/battery',
    label: t('status.battery'),
    ...batteryReading.value,
  },
  {
    to: '/connection',
    label: t('status.network'),
    ...networkReading.value,
  },
  {
    to: '/system',
    label: t('status.storage'),
    ...storageReading.value,
  },
  {
    to: '/camera',
    label: t('camera.title'),
    ...cameraReading.value,
  },
  {
    to: '/sound',
    label: t('sound.title'),
    value: soundStatusLabel.value,
    detail: t('sound.tapToMeasure'),
    text: true,
  },
  {
    to: '/gps',
    label: t('status.gps'),
    value: locationStatusLabel.value,
    detail: t('gps.tapToOpen'),
    text: true,
  },
])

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
    soundStatus.value = microphone === 'granted'
      ? 'ready'
      : 'permission-needed'
  }
  catch {
    soundStatus.value = 'unavailable'
  }
}

onMounted(loadSoundStatus)
</script>

<template>
  <div class="flex w-full flex-col gap-5">
    <div class="grid grid-cols-2 overflow-hidden rounded-lg border border-muted bg-elevated">
      <StatusTile
        v-for="(tile, index) in tiles"
        :key="tile.to"
        v-bind="tile"
        :class="[index % 2 === 1 && 'border-l', index >= 2 && 'border-t']"
      />
    </div>

    <div class="min-w-0">
      <PageSection :title="t('home.sensors')">
        <template #aside>
          <span class="flex items-center gap-2">
            <span v-if="status === 'ready'" class="text-sm text-muted">
              {{ t('home.availableCount', { available: available.length, total: sensorCatalog.length }) }}
            </span>
            <DemoBadge v-if="demo" />
          </span>
        </template>

        <PageState :status="status" :error="errorMessage" @retry="reload">
          <template #loading>
            <div class="mt-3 grid grid-cols-2 gap-3 xs:grid-cols-3 sm:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
              <USkeleton v-for="index in 6" :key="index" class="h-32 rounded-lg" />
            </div>
          </template>

          <StatePanel
            v-if="available.length === 0"
            icon="i-ph-device-mobile"
            :title="t('home.noSensors')"
            :description="t('home.noSensorsHint')"
            @retry="reload"
          />

          <template v-else>
            <UToggleGroup
              :model-value="activeFilter"
              :items="groupOptions"
              variant="outline"
              active-variant="solid"
              size="sm"
              class="mt-3 flex-wrap gap-1.5"
              :ui="{ item: 'min-h-10 rounded-full' }"
              :aria-label="t('home.groupFilter')"
              @update:model-value="value => activeGroup = groupOptions.find(option => option.value === value)?.value ?? 'all'"
            >
              <template #trailing="{ item }">
                <span class="font-mono text-xs tabular-nums opacity-70">{{ sensorsIn(item.value).length }}</span>
              </template>
            </UToggleGroup>

            <div
              class="mt-3 grid grid-cols-2 gap-3 xs:grid-cols-3 sm:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6"
            >
              <NuxtLink
                v-for="sensor in sensorsIn(activeFilter)"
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

            <div v-if="missing.length > 0" class="mt-4 flex">
              <NuxtLink
                to="/missing"
                class="inline-flex items-center gap-1.5 text-sm text-muted transition-colors hover:text-primary"
              >
                <UIcon name="i-ph-warning-circle" class="size-4" />
                {{ t('home.unavailableCount', { count: missing.length }) }}
              </NuxtLink>
            </div>
          </template>
        </PageState>
      </PageSection>
    </div>
  </div>
</template>
