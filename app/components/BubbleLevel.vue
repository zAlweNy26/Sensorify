<script setup lang="ts">
const { values, demo } = defineProps<{
  /** ACCELEROMETER reading in m/s². */
  values: number[]
  demo: boolean
}>()

// Tilt that puts the bubble on the edge of the circle.
const MAX_TILT = 10
const FLAT_TOLERANCE = 1
const TRAVEL = 78

const { t, locale } = useI18n()

const tilt = computed(() => {
  if (values.length < 3)
    return null
  // iOS reports gravity itself, Android the push that holds the phone up: opposite signs.
  const upward = getAppPlatform() === 'ios' && !demo
    ? values.map(value => -value)
    : values
  return tiltFromAccel(upward)
})

const isFlat = computed(() => tilt.value !== null
  && Math.abs(tilt.value.pitch) <= FLAT_TOLERANCE
  && Math.abs(tilt.value.roll) <= FLAT_TOLERANCE)

// The bubble floats to the raised side and stops at the rim.
const bubble = computed(() => {
  const x = (tilt.value?.roll ?? 0) / MAX_TILT
  const y = -(tilt.value?.pitch ?? 0) / MAX_TILT
  const scale = Math.min(1, 1 / Math.hypot(x, y))
  return { cx: x * scale * TRAVEL, cy: y * scale * TRAVEL }
})

const pitchText = computed(() => formatDegrees(tilt.value?.pitch))
const rollText = computed(() => formatDegrees(tilt.value?.roll))
const stateText = computed(() => {
  if (!tilt.value)
    return '—'
  return isFlat.value
    ? t('level.flat')
    : t('level.tilted')
})
const bubbleLabel = computed(() => t('level.bubbleAria', { pitch: pitchText.value, roll: rollText.value }))

function formatDegrees(value: number | undefined): string {
  if (value === undefined)
    return '—'
  // Adding 0 turns -0 into 0, so a tiny negative tilt does not read "-0.0°".
  return `${formatFixed(Math.round(value * 10) / 10 + 0, locale.value, 1)}°`
}
</script>

<template>
  <PageSection :title="t('level.title')">
    <div class="mt-2 flex flex-col items-center gap-4">
      <svg
        role="img"
        :aria-label="bubbleLabel"
        viewBox="-100 -100 200 200"
        class="size-64 max-w-full"
        :class="isFlat ? 'text-app-ok' : 'text-muted'"
      >
        <circle r="96" fill="none" stroke="currentColor" stroke-width="2" />
        <circle r="20" fill="none" stroke="currentColor" stroke-width="1.5" />
        <line x1="-96" x2="96" stroke="currentColor" stroke-width="0.5" />
        <line y1="-96" y2="96" stroke="currentColor" stroke-width="0.5" />
        <circle
          :cx="bubble.cx"
          :cy="bubble.cy"
          r="16"
          class="fill-primary/70"
        />
      </svg>

      <span
        class="text-2xl font-medium"
        :class="isFlat ? 'text-app-ok' : 'text-highlighted'"
      >
        {{ stateText }}
      </span>

      <div class="w-full">
        <DefRow :label="t('level.frontBack')" :value="pitchText" mono />
        <DefRow :label="t('level.sideToSide')" :value="rollText" mono />
        <p class="mt-2 text-sm leading-relaxed text-muted">
          {{ t('level.hint') }}
        </p>
      </div>
    </div>
  </PageSection>
</template>
