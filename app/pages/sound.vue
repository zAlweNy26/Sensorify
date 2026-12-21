<script setup lang="ts">
import type { SoundLevel } from '@danyalwe/capacitor-sound'
import type { SensorSample } from '~/utils/format'
import { Sound } from '@danyalwe/capacitor-sound'
import { useIntervalFn } from '@vueuse/core'

definePageMeta({ titleKey: 'sound.title', parent: '/' })

const WINDOW_MS = 10_000

const { t, locale } = useI18n()
const { demo, chartStats, samplingRate } = usePreferences()
const interval = computed(() => SOUND_INTERVALS[samplingRate.value])

const latest = ref<SoundLevel | null>(null)
const samples = ref<SensorSample[]>([])

const { resume: startDemo } = useIntervalFn(pushDemoLevel, interval, { immediate: false })

const { status, errorMessage, reload } = useDeviceData({
  loadDemo() {
    pushDemoLevel()
    startDemo()
  },
  async load() {
    latest.value = null
    samples.value = []

    if (getAppPlatform() === 'web' && !hasWebMicrophone())
      throw new Error('Microphone not supported')
    if (!await requestMicrophone())
      throw new Error('Microphone permission denied')
  },
  stream: {
    plugin: Sound,
    listen: () => Sound.addListener('soundLevel', pushLevel),
    start: () => Sound.start({ interval: interval.value }),
  },
})

// A running meter ignores a second start(), so a new rate needs a full restart.
watch(samplingRate, reload)

const microphoneIssue = computed(() => {
  if (status.value !== 'error')
    return null
  if (/permission|denied|not allowed|notallowed/i.test(errorMessage.value))
    return 'denied'
  if (/not available|not supported|unsupported/i.test(errorMessage.value))
    return 'unsupported'
  return null
})

const noiseValue = computed(() => formatFixed(latest.value?.decibels, locale.value, 1))

const amplitudeValue = computed(() => {
  const amplitude = latest.value?.amplitude
  if (!amplitude || amplitude <= 0)
    return '—'
  return formatFixed(20 * Math.log10(amplitude / 32767), locale.value, 1)
})

const bandText = computed(() => {
  const decibels = latest.value?.decibels
  return isFiniteNumber(decibels)
    ? t(`sound.band.${soundBand(decibels)}`)
    : ''
})

const noiseText = computed(() => `${t('sound.noise')} = ${noiseValue.value} dB`)
const amplitudeText = computed(() => `${t('sound.amplitude')} = ${amplitudeValue.value} dBFS`)

const statusLiveText = computed(() => {
  if (status.value === 'ready')
    return t('sound.statusReady')
  if (microphoneIssue.value === 'denied')
    return t('sound.permissionDenied')
  if (microphoneIssue.value === 'unsupported')
    return t('sound.unsupported')
  if (status.value === 'error')
    return t('common.errorTitle')
  return ''
})

function pushLevel(level: SoundLevel) {
  latest.value = level
  const cutoff = level.timestamp - WINDOW_MS
  const levels = samples.value
  levels.push({
    t: level.timestamp,
    values: [level.decibels],
  })
  // Levels arrive in time order, so the stale ones sit at the front.
  levels.splice(0, levels.findIndex(sample => sample.t >= cutoff))
}

function pushDemoLevel() {
  pushLevel(demoSoundLevel(Date.now() / 1000))
}

/** The same window and energy average as the chart lines. */
function statsRows(): ShareReading['rows'] {
  const levels = samples.value.map(sample => sample.values[0]).filter(isFiniteNumber)
  if (levels.length === 0)
    return []

  const { min, max } = seriesStats(samples.value, 0)
  return [
    {
      label: t('sensor.min'),
      value: min,
    },
    {
      label: t('sensor.max'),
      value: max,
    },
    {
      label: t('sensor.avg'),
      value: energyAverage(levels),
    },
  ].map(({ label, value }) => ({ label, value: `${formatFixed(value, locale.value, 1)} dB` }))
}

function shareReading(): ShareReading {
  return {
    value: noiseValue.value,
    unit: 'dB',
    rows: [
      {
        label: t('sound.amplitude'),
        value: `${amplitudeValue.value} dBFS`,
      },
      ...statsRows(),
    ],
    // A copy: the window keeps changing in place while the card draws.
    chart: {
      samples: [...samples.value],
      series: 1,
    },
    time: latest.value?.timestamp,
  }
}

async function requestMicrophone(): Promise<boolean> {
  const { microphone } = await Sound.checkPermissions()
  return microphone === 'granted'
    || (await Sound.requestPermissions()).microphone === 'granted'
}
</script>

<template>
  <div>
    <span class="sr-only" role="status" aria-live="polite">{{ statusLiveText }}</span>
    <StatePanel
      v-if="microphoneIssue === 'denied'"
      icon="i-ph-microphone-slash"
      tone="warning"
      :title="t('sound.permissionDenied')"
      :description="t('sound.permissionHint')"
      @retry="reload"
    />

    <StatePanel
      v-else-if="microphoneIssue === 'unsupported'"
      icon="i-ph-microphone-slash"
      :title="t('sound.unsupported')"
      :description="t('sound.unsupportedHint')"
      @retry="reload"
    />

    <PageState v-else :status="status" :error="errorMessage" @retry="reload">
      <template #loading>
        <div class="space-y-2">
          <USkeleton class="h-14 w-32" />
          <USkeleton class="h-6 w-full" />
          <USkeleton class="h-24 w-full" />
        </div>
      </template>

      <div class="flex flex-col gap-5">
        <div>
          <DemoBadge v-if="demo" class="mb-2" />
          <div class="flex items-baseline gap-2">
            <span class="pt-3 font-mono text-6xl leading-none font-semibold tracking-tighter text-primary tabular-nums">
              {{ noiseValue }}
            </span>
            <span class="font-mono text-lg font-medium text-muted">dB</span>
            <ShareButton
              class="ml-auto self-start"
              :title="t('sound.title')"
              :reading="shareReading"
              :disabled="!latest"
            />
          </div>
          <p v-if="bandText" class="mt-2 text-base font-medium text-highlighted">
            {{ bandText }}
          </p>
          <div class="mt-2 text-sm text-muted">
            {{ noiseText }}
          </div>
          <div class="text-sm text-muted">
            {{ amplitudeText }}
          </div>
        </div>

        <SensorChart
          :samples="samples"
          :window-ms="WINDOW_MS"
          :labels="[t('sound.noise')]"
          :decimals="1"
          :average="energyAverage"
        />
        <p v-if="chartStats" class="-mt-3 text-xs text-dimmed">
          {{ t('sound.avgNote') }}
        </p>

        <PageSection :title="t('sound.title')">
          <p class="mt-1 text-sm leading-relaxed text-muted">
            {{ t('sound.info') }}
          </p>
        </PageSection>
      </div>
    </PageState>
  </div>
</template>
