<script setup lang="ts">
import type {
  CameraDevice,
  CameraHardwareLevel,
  CameraResolution,
  CameraSensorDetails,
  CameraVideoResolution,
} from '@danyalwe/capacitor-camera'
import { CameraInfo } from '@danyalwe/capacitor-camera'

const { t, n } = useI18n()
const { demoMode } = usePreferences()
const demo = computed(() => demoMode.value || isDemoMode())

const status = ref<'loading' | 'ready' | 'error'>('loading')
const errorMessage = ref('')
const cameras = ref<CameraDevice[]>([])

function formatResolution(resolution?: CameraResolution): string | null {
  if (!resolution)
    return null

  return `${resolution.width} × ${resolution.height} px`
}

function formatShortResolution(resolution: CameraResolution): string {
  return `${resolution.width} × ${resolution.height}`
}

function megapixels(resolution?: CameraResolution): string | null {
  if (!resolution)
    return null

  const value = (resolution.width * resolution.height) / 1e6
  return t('camera.megapixelsValue', {
    value: n(value, { maximumFractionDigits: 1 }),
  })
}

function facingLabel(facing: CameraDevice['facing']): string {
  const key = `camera.facing.${facing}`
  const translated = t(key)
  return translated === key
    ? facing
    : translated
}

function formatFrameRate(fps?: number): string | null {
  if (fps === undefined)
    return null

  return t('camera.frameRateValue', {
    value: n(fps, { maximumFractionDigits: 1 }),
  })
}

function maxVideoFrameRate(camera: CameraDevice): string | null {
  const rates = camera.videoResolutions
    ?.map(entry => entry.maxFrameRate)
    .filter((rate): rate is number => rate !== undefined) ?? []

  if (rates.length === 0)
    return null

  return formatFrameRate(Math.max(...rates))
}

function videoResolutionLabel(entry: CameraVideoResolution): string {
  const resolution = formatShortResolution(entry)
  const frameRate = formatFrameRate(entry.maxFrameRate)
  return frameRate
    ? `${resolution} · ${frameRate}`
    : resolution
}

function cameraFeatures(camera: CameraDevice): string[] {
  const features: string[] = []

  if (camera.flashAvailable)
    features.push(t('camera.flash'))
  if (camera.torchAvailable)
    features.push(t('camera.torch'))
  if (camera.opticalStabilization)
    features.push(t('camera.opticalStabilization'))
  if (camera.videoStabilization)
    features.push(t('camera.videoStabilization'))
  if (camera.videoHdr)
    features.push(t('camera.videoHdr'))

  return features
}

function zoomRange(camera: CameraDevice): string | null {
  const { minZoom, maxZoom } = camera
  if (minZoom === undefined && maxZoom === undefined)
    return null

  const min = minZoom ?? 1
  if (maxZoom === undefined || min === maxZoom)
    return `${n(maxZoom ?? min, { maximumFractionDigits: 1 })}×`

  return `${n(min, { maximumFractionDigits: 1 })}–${n(maxZoom, { maximumFractionDigits: 1 })}×`
}

function metadataRows(camera: CameraDevice) {
  const rows = [
    {
      label: t('camera.frameRate'),
      value: maxVideoFrameRate(camera),
      mono: true,
    },
    {
      label: t('camera.zoom'),
      value: zoomRange(camera),
      mono: true,
    },
    {
      label: t('camera.physicalCameras'),
      value: camera.physicalCameraIds?.length
        ? camera.physicalCameraIds.join(', ')
        : null,
      mono: true,
    },
  ]

  return rows.filter(row => row.value !== null)
}

function physicalSize(sensor: CameraSensorDetails): string | null {
  if (!sensor.physicalSizeMm)
    return null

  const { width, height } = sensor.physicalSizeMm
  return `${n(width, { maximumFractionDigits: 2 })} × ${n(height, { maximumFractionDigits: 2 })} mm`
}

function focalLengths(sensor: CameraSensorDetails): string | null {
  if (!sensor.focalLengthsMm?.length)
    return null

  const values = sensor.focalLengthsMm.map(value => n(value, { maximumFractionDigits: 2 }))
  return `${values.join(', ')} mm`
}

function apertures(sensor: CameraSensorDetails): string | null {
  if (!sensor.apertures?.length)
    return null

  return sensor.apertures
    .map(value => `f/${n(value, { maximumFractionDigits: 2 })}`)
    .join(', ')
}

function minFocusDistance(sensor: CameraSensorDetails): string | null {
  if (sensor.minFocusDistanceDiopters === undefined)
    return null

  return `${n(sensor.minFocusDistanceDiopters, { maximumFractionDigits: 1 })} dpt`
}

function hardwareLevel(level?: CameraHardwareLevel): string | null {
  if (!level)
    return null

  const key = `camera.hardwareLevel.${level}`
  const translated = t(key)
  return translated === key
    ? level
    : translated
}

function capabilityList(sensor: CameraSensorDetails): string | null {
  if (!sensor.capabilities)
    return null

  const labels = Object.entries(sensor.capabilities)
    .filter(([, supported]) => supported)
    .map(([key]) => t(`camera.capabilities.${key}`))

  return labels.length > 0
    ? labels.join(', ')
    : null
}

function sensorRows(camera: CameraDevice) {
  const sensor = camera.sensor
  if (!sensor)
    return []

  const rows = [
    {
      label: t('camera.sensorPhysicalSize'),
      value: physicalSize(sensor),
    },
    {
      label: t('camera.sensorPixelArray'),
      value: formatResolution(sensor.pixelArraySize),
    },
    {
      label: t('camera.sensorActiveArray'),
      value: formatResolution(sensor.activeArraySize),
    },
    {
      label: t('camera.sensorOrientation'),
      value: sensor.orientationDegrees === undefined
        ? null
        : `${n(sensor.orientationDegrees)}°`,
    },
    {
      label: t('camera.sensorFocalLengths'),
      value: focalLengths(sensor),
    },
    {
      label: t('camera.sensorApertures'),
      value: apertures(sensor),
    },
    {
      label: t('camera.sensorMinFocusDistance'),
      value: minFocusDistance(sensor),
    },
    {
      label: t('camera.sensorHardwareLevel'),
      value: hardwareLevel(sensor.hardwareLevel),
    },
    {
      label: t('camera.sensorCapabilities'),
      value: capabilityList(sensor),
    },
  ]

  return rows.filter((row): row is { label: string, value: string } => row.value !== null)
}

function hasDetails(camera: CameraDevice): boolean {
  return Boolean(
    camera.photoResolutions?.length
    || camera.videoResolutions?.length
    || camera.sensor,
  )
}

async function load() {
  status.value = 'loading'
  errorMessage.value = ''

  try {
    if (demo.value) {
      cameras.value = demoCameraInfos().cameras
      status.value = 'ready'
      return
    }

    cameras.value = (await CameraInfo.getInfos()).cameras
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
</script>

<template>
  <div>
    <div v-if="status === 'loading'" class="space-y-2">
      <USkeleton class="h-3 w-1/4" />
      <USkeleton class="h-9 w-full" />
      <USkeleton class="h-9 w-full" />
      <USkeleton class="h-9 w-full" />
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
      v-else-if="cameras.length === 0"
      icon="i-ph-camera"
      :title="t('camera.noCameras')"
      :description="t('camera.noCamerasHint')"
    />

    <div v-else class="grid grid-cols-1 items-start gap-x-4 gap-y-5 md:grid-cols-2">
      <PageSection
        v-for="(camera, index) in cameras"
        :key="camera.id"
        :title="t('camera.name', { number: index + 1 })"
      >
        <div>
          <DefRow :label="t('camera.facingLabel')" :value="facingLabel(camera.facing)" />
          <DefRow :label="t('camera.megapixels')" :value="megapixels(camera.maxPhotoResolution)" mono />
          <DefRow :label="t('camera.photoResolution')" :value="formatResolution(camera.maxPhotoResolution)" mono />
          <DefRow :label="t('camera.videoResolution')" :value="formatResolution(camera.maxVideoResolution)" mono />
          <DefRow
            v-for="row in metadataRows(camera)"
            :key="row.label"
            :label="row.label"
            :value="row.value"
            :mono="row.mono"
          />
          <div v-if="cameraFeatures(camera).length" class="border-b border-muted py-2">
            <h3 class="mb-1.5 text-sm font-medium text-muted">
              {{ t('camera.features') }}
            </h3>
            <div class="flex flex-wrap gap-1.5">
              <UBadge
                v-for="feature in cameraFeatures(camera)"
                :key="feature"
                color="neutral"
                variant="outline"
                size="lg"
                class="rounded-full px-2.5 py-1 text-sm text-muted ring-muted"
              >
                {{ feature }}
              </UBadge>
            </div>
          </div>
        </div>

        <details v-if="hasDetails(camera)" class="mt-2">
          <summary class="flex min-h-11 cursor-pointer select-none items-center text-sm font-medium text-muted transition-colors hover:text-primary">
            {{ t('camera.moreDetails') }}
          </summary>

          <div class="space-y-3 pt-1">
            <div v-if="camera.photoResolutions?.length">
              <h3 class="mb-1.5 text-sm font-medium text-muted">
                {{ t('camera.supportedPhotoResolutions') }}
              </h3>
              <div class="flex flex-wrap gap-1.5">
                <UBadge
                  v-for="resolution in camera.photoResolutions"
                  :key="`${resolution.width}x${resolution.height}`"
                  color="neutral"
                  variant="outline"
                  size="sm"
                  class="rounded-full px-2 py-0.5 font-mono text-xs tabular-nums text-muted ring-muted"
                >
                  {{ formatShortResolution(resolution) }}
                </UBadge>
              </div>
            </div>

            <div v-if="camera.videoResolutions?.length">
              <h3 class="mb-1.5 text-sm font-medium text-muted">
                {{ t('camera.supportedVideoResolutions') }}
              </h3>
              <div class="flex flex-wrap gap-1.5">
                <UBadge
                  v-for="resolution in camera.videoResolutions"
                  :key="`${resolution.width}x${resolution.height}`"
                  color="neutral"
                  variant="outline"
                  size="sm"
                  class="rounded-full px-2 py-0.5 font-mono text-xs tabular-nums text-muted ring-muted"
                >
                  {{ videoResolutionLabel(resolution) }}
                </UBadge>
              </div>
            </div>

            <div v-if="sensorRows(camera).length" class="border-t border-muted pt-2">
              <h3 class="mb-1 text-sm font-medium text-muted">
                {{ t('camera.sensor') }}
              </h3>
              <DefRow
                v-for="row in sensorRows(camera)"
                :key="row.label"
                :label="row.label"
                :value="row.value"
                mono
              />
            </div>
          </div>
        </details>
      </PageSection>
    </div>
  </div>
</template>
