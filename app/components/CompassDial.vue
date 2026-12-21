<script setup lang="ts">
import { usePreferredReducedMotion, useScreenOrientation } from '@vueuse/core'

const { values } = defineProps<{
  /** ABSOLUTE_ORIENTATION reading: azimuth, pitch and roll in radians. */
  values: number[]
}>()

// Share of each new reading kept, to calm magnetometer jitter.
const SMOOTHING = 0.5
const TICKS = Array.from({ length: 36 }, (_, index) => index * 10)
const LETTERS = [
  { point: 'n', angle: 0 },
  { point: 'e', angle: 90 },
  { point: 's', angle: 180 },
  { point: 'w', angle: 270 },
] as const

const { t, locale } = useI18n()
const reducedMotion = usePreferredReducedMotion()
const { angle: screenAngle } = useScreenOrientation()

const heading = ref<number | null>(null)

watch(() => values, ([azimuth]) => {
  if (!isFiniteNumber(azimuth)) {
    heading.value = null
    return
  }

  const next = headingDegrees(azimuth, screenAngle.value ?? 0)
  const factor = reducedMotion.value === 'reduce'
    ? 1
    : SMOOTHING
  heading.value = heading.value === null
    ? next
    : smoothAngle(heading.value, next, factor)
})

const headingText = computed(() => heading.value === null
  ? '—'
  : `${formatFixed(Math.round(heading.value) % 360, locale.value, 0)}°`)
const pointText = computed(() => heading.value === null
  ? ''
  : t(`compass.points.${cardinal(heading.value)}`))
const dialLabel = computed(() => t('compass.dialAria', {
  heading: `${headingText.value} ${pointText.value}`.trim(),
}))
const dialRotation = computed(() => `rotate(${-(heading.value ?? 0)})`)
</script>

<template>
  <PageSection :title="t('compass.title')">
    <div class="mt-2 flex flex-col items-center gap-4">
      <svg
        role="img"
        :aria-label="dialLabel"
        viewBox="-100 -100 200 200"
        class="size-64 max-w-full text-muted"
      >
        <circle r="96" fill="none" stroke="currentColor" stroke-width="2" />
        <g :transform="dialRotation">
          <line
            v-for="tick in TICKS"
            :key="tick"
            y1="-94"
            :y2="tick % 90 === 0 ? -80 : -87"
            stroke="currentColor"
            :stroke-width="tick % 30 === 0 ? 2 : 1"
            :transform="`rotate(${tick})`"
          />
          <text
            v-for="letter in LETTERS"
            :key="letter.point"
            y="-60"
            text-anchor="middle"
            dominant-baseline="middle"
            :transform="`rotate(${letter.angle})`"
            class="text-lg font-semibold"
            :class="letter.point === 'n' ? 'fill-primary' : 'fill-current'"
          >
            {{ t(`compass.points.${letter.point}`) }}
          </text>
        </g>
        <path d="M0 -99 L-7 -84 L7 -84 Z" class="fill-primary" />
      </svg>

      <div class="flex items-baseline gap-3">
        <span class="pt-3 font-mono text-6xl leading-none font-semibold tracking-tighter text-primary tabular-nums">
          {{ headingText }}
        </span>
        <span class="text-2xl font-medium text-highlighted">{{ pointText }}</span>
      </div>
      <p class="text-sm text-muted">
        {{ t('compass.magneticNorth') }}
      </p>

      <p class="text-sm leading-relaxed text-muted">
        {{ t('compass.flatHint') }} {{ t('compass.calibrateHint') }}
      </p>
    </div>
  </PageSection>
</template>
