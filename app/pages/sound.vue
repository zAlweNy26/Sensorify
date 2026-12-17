<script setup lang="ts">
import type { SoundLevel } from '@danyalwe/capacitor-sound'
import type { SensorSample } from '~/utils/format'
import { Sound } from '@danyalwe/capacitor-sound'

type Status = 'loading' | 'ready' | 'error' | 'denied' | 'unsupported'

const { t, n } = useI18n()
const { demoMode } = usePreferences()
const demo = computed(() => demoMode.value || isDemoMode())

const status = ref<Status>('loading')
const errorMessage = ref('')
const latest = ref<SoundLevel | null>(null)
const samples = ref<SensorSample[]>([])
let demoTimer: ReturnType<typeof setInterval> | undefined

const noiseValue = computed(() =>
  latest.value
    ? n(latest.value.decibels, { key: 'number', minimumFractionDigits: 1, maximumFractionDigits: 1 })
    : '—',
)

const amplitudeValue = computed(() =>
  latest.value
    ? n(Math.round(latest.value.amplitude), { key: 'number' })
    : '—',
)

const noiseText = computed(() => `${t('sound.noise')} = ${noiseValue.value} dB`)
const amplitudeText = computed(() => `${t('sound.amplitude')} = ${amplitudeValue.value} Pa`)

const statusLiveText = computed(() => {
  if (status.value === 'ready')
    return t('sound.statusReady')
  if (status.value === 'denied')
    return t('sound.permissionDenied')
  if (status.value === 'unsupported')
    return t('sound.unsupported')
  if (status.value === 'error')
    return t('common.errorTitle')
  return ''
})

function hasWebMicrophone(): boolean {
  return typeof navigator !== 'undefined' && typeof navigator.mediaDevices?.getUserMedia === 'function'
}

function isPermissionDenied(cause: unknown): boolean {
  const message = cause instanceof Error
    ? cause.message
    : String(cause)
  return /permission|denied|not allowed|notallowed/i.test(message)
}

function pushLevel(level: SoundLevel) {
  latest.value = level
  const cutoff = level.timestamp - 10000
  samples.value = [
    ...samples.value,
    {
      t: level.timestamp,
      values: [level.decibels],
    },
  ].filter(sample => sample.t >= cutoff)
}

async function cleanup() {
  if (demoTimer !== undefined) {
    clearInterval(demoTimer)
    demoTimer = undefined
  }

  if (demo.value)
    return

  await Sound.stop().catch(() => {})
  await Sound.removeAllListeners().catch(() => {})
}

async function load() {
  await cleanup()
  status.value = 'loading'
  errorMessage.value = ''
  latest.value = null
  samples.value = []

  if (demo.value) {
    pushLevel(demoSoundLevel(Date.now() / 1000))
    demoTimer = setInterval(() => {
      pushLevel(demoSoundLevel(Date.now() / 1000))
    }, 250)
    status.value = 'ready'
    return
  }

  if (getAppPlatform() === 'web' && !hasWebMicrophone()) {
    status.value = 'unsupported'
    return
  }

  try {
    let permission = await Sound.checkPermissions()
    if (permission.microphone !== 'granted')
      permission = await Sound.requestPermissions()

    if (permission.microphone !== 'granted') {
      status.value = 'denied'
      return
    }

    await Sound.addListener('soundLevel', pushLevel)
    await Sound.start()
    status.value = 'ready'
  }
  catch (cause) {
    await cleanup()

    if (isPermissionDenied(cause)) {
      status.value = 'denied'
      return
    }

    const message = cause instanceof Error
      ? cause.message
      : String(cause)
    if (/not available|not supported|unsupported/i.test(message)) {
      status.value = 'unsupported'
      errorMessage.value = message
      return
    }

    status.value = 'error'
    errorMessage.value = message
  }
}

onMounted(load)
onBeforeUnmount(() => {
  void cleanup()
})
</script>

<template>
  <div>
    <span class="sr-only" role="status" aria-live="polite">{{ statusLiveText }}</span>
    <div v-if="status === 'loading'" class="space-y-2">
      <USkeleton class="h-14 w-32" />
      <USkeleton class="h-6 w-full" />
      <USkeleton class="h-24 w-full" />
    </div>

    <StatePanel
      v-else-if="status === 'denied'"
      icon="i-ph-microphone-slash"
      tone="warning"
      :title="t('sound.permissionDenied')"
      :description="t('sound.permissionHint')"
    >
      <template #action>
        <UButton color="primary" size="sm" class="min-h-11" @click="load">
          {{ t('common.retry') }}
        </UButton>
      </template>
    </StatePanel>

    <StatePanel
      v-else-if="status === 'unsupported'"
      icon="i-ph-microphone-slash"
      tone="muted"
      :title="t('sound.unsupported')"
      :description="errorMessage || t('sound.unsupportedHint')"
    >
      <template #action>
        <UButton color="primary" size="sm" class="min-h-11" @click="load">
          {{ t('common.retry') }}
        </UButton>
      </template>
    </StatePanel>

    <StatePanel
      v-else-if="status === 'error'"
      icon="i-ph-warning-circle"
      tone="error"
      :title="t('common.errorTitle')"
      :description="errorMessage"
    >
      <template #action>
        <UButton color="primary" size="sm" class="min-h-11" @click="load">
          {{ t('common.retry') }}
        </UButton>
      </template>
    </StatePanel>

    <div v-else class="flex flex-col gap-5">
      <div>
        <UBadge
          v-if="demo"
          color="neutral"
          variant="outline"
          size="md"
          icon="i-ph-flask"
          class="mb-2 rounded-full font-medium text-app-warn ring-muted"
        >
          {{ t('sensor.preview') }}
        </UBadge>
        <div class="flex items-baseline gap-2">
          <span class="font-mono text-6xl font-semibold leading-none tabular-nums tracking-tighter text-primary">
            {{ noiseValue }}
          </span>
          <span class="font-mono text-lg font-medium text-muted">dB</span>
        </div>
        <div class="mt-2 text-sm text-muted">
          {{ noiseText }}
        </div>
        <div class="text-sm text-muted">
          {{ amplitudeText }}
        </div>
      </div>

      <SensorChart
        :samples="samples"
        :window-ms="10000"
        :labels="[t('sound.noise')]"
        unit="dB"
        :decimals="1"
      />

      <PageSection :title="t('sound.title')">
        <p class="mt-1 text-sm leading-relaxed text-muted">
          {{ t('sound.info') }}
        </p>
      </PageSection>
    </div>
  </div>
</template>
