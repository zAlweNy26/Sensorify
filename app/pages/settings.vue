<script setup lang="ts">
import type { ChartWindow, SamplingRate, UnitSystem } from '~/utils/settings'
import {
  CHART_WINDOW_OPTIONS,
  parseChartWindow,
  parseSamplingRate,
  parseUnitSystem,
  SAMPLING_RATE_INTERVALS,
} from '~/utils/settings'

const { t, locales, locale, setLocale } = useI18n()
const colorMode = useColorMode()
const runtimeConfig = useRuntimeConfig()
const {
  unitSystem,
  chartWindow,
  samplingRate,
  keepAwake,
  lockOrientation,
  demoMode,
  setUnitSystem,
  setChartWindow,
  setSamplingRate,
  setKeepAwake,
  setLockOrientation,
  setDemoMode,
} = usePreferences()

const reviewUrl = 'https://play.google.com/store/apps/details?id=it.alwe.sensorify'
const version = computed(() => String(runtimeConfig.public.appVersion ?? ''))

const appearance = computed(() => [
  {
    value: 'system',
    label: t('settings.system'),
    icon: 'i-ph-desktop',
  },
  {
    value: 'light',
    label: t('settings.light'),
    icon: 'i-ph-sun',
  },
  {
    value: 'dark',
    label: t('settings.dark'),
    icon: 'i-ph-moon',
  },
])

const languageOptions = computed(() => locales.value.map(item => ({
  value: item.code,
  label: item.name ?? item.code,
})))

const unitOptions = computed(() => [
  {
    value: 'metric',
    label: t('settings.metric'),
  },
  {
    value: 'imperial',
    label: t('settings.imperial'),
  },
])

const chartWindowOptions = computed(() => CHART_WINDOW_OPTIONS.map(value => ({
  value,
  label: value === 30_000
    ? `${formatCompactNumber(30, locale.value, 0)} ${t('units.secShort')}`
    : `${formatCompactNumber(value / 60_000, locale.value, 0)} ${t('units.minShort')}`,
})))

const samplingRateOptions = computed(() => [
  {
    value: 'fast',
    label: t('settings.samplingFast'),
  },
  {
    value: 'balanced',
    label: t('settings.samplingBalanced'),
  },
  {
    value: 'saver',
    label: t('settings.samplingSaver'),
  },
])

const activeUnits = computed(() => unitSystem.value === 'metric'
  ? 'm/s² · °C · hPa · cm'
  : 'ft/s² · °F · inHg · in')

const samplingFrequency = computed(() => formatCompactNumber(
  1000 / SAMPLING_RATE_INTERVALS[samplingRate.value],
  locale.value,
  0,
))

const samplingHint = computed(() => {
  if (samplingRate.value === 'fast')
    return t('settings.samplingFastHint')
  if (samplingRate.value === 'balanced')
    return t('settings.samplingBalancedHint')
  return t('settings.samplingSaverHint')
})

function tabsUi(columns: 2 | 3) {
  return {
    root: 'w-full',
    list: columns === 2
      ? 'grid w-full grid-cols-2 gap-0.5 rounded-xl border border-muted bg-elevated p-1'
      : 'grid w-full grid-cols-3 gap-0.5 rounded-xl border border-muted bg-elevated p-1',
    indicator: 'inset-y-1 rounded-lg bg-primary shadow-none',
    trigger: 'min-h-11 justify-center rounded-lg px-0 py-2 text-sm',
    leadingIcon: 'size-3.5',
  }
}

function setAppearance(value: string | number) {
  colorMode.preference = String(value) as 'system' | 'light' | 'dark'
}

function setUnits(value: string | number) {
  const parsed = parseUnitSystem(String(value))
  if (parsed)
    setUnitSystem(parsed as UnitSystem)
}

function setWindow(value: string | number) {
  const parsed = parseChartWindow(String(value))
  if (parsed)
    setChartWindow(parsed as ChartWindow)
}

function setSampling(value: string | number) {
  const parsed = parseSamplingRate(String(value))
  if (parsed)
    setSamplingRate(parsed as SamplingRate)
}

async function selectLocale(code: string) {
  await setLocale(code as typeof locale.value)
}
</script>

<template>
  <div class="mx-auto grid w-full max-w-5xl grid-cols-1 items-start gap-x-4 gap-y-5 p-2 lg:p-4 md:grid-cols-2">
    <PageSection :title="t('settings.display')" class="md:row-span-2">
      <div class="flex flex-col gap-5 px-4 pt-1">
        <div>
          <div class="mb-2 text-sm font-medium text-default">
            {{ t('settings.appearance') }}
          </div>
          <div role="group" :aria-label="t('settings.appearance')">
            <UTabs
              :model-value="colorMode.preference"
              :items="appearance"
              :content="false"
              size="sm"
              :ui="tabsUi(3)"
              @update:model-value="setAppearance"
            />
          </div>
        </div>

        <div>
          <div class="mb-2 text-sm font-medium text-default">
            {{ t('settings.language') }}
          </div>
          <USelectMenu
            :model-value="locale"
            :items="languageOptions"
            value-key="value"
            label-key="label"
            :search-input="false"
            :aria-label="t('settings.language')"
            :ui="{
              base: 'min-h-12 w-full rounded-xl border border-muted bg-elevated px-3 text-base text-default shadow-none',
              group: 'p-1.5',
              item: 'min-h-12 px-3 py-2.5 text-base gap-2',
            }"
            @update:model-value="code => selectLocale(String(code))"
          />
        </div>

        <div>
          <div class="mb-2 text-sm font-medium text-default">
            {{ t('settings.units') }}
          </div>
          <div role="group" :aria-label="t('settings.units')">
            <UTabs
              :model-value="unitSystem"
              :items="unitOptions"
              :content="false"
              size="sm"
              :ui="tabsUi(2)"
              @update:model-value="setUnits"
            />
          </div>
          <p class="mt-2 font-mono text-xs tabular-nums text-muted">
            {{ activeUnits }}
          </p>
        </div>

        <div class="flex items-start justify-between gap-4">
          <div>
            <div class="text-sm font-medium text-default">
              {{ t('settings.keepAwake') }}
            </div>
            <p class="mt-1 text-xs text-muted">
              {{ t('settings.keepAwakeHint') }}
            </p>
          </div>
          <USwitch
            :model-value="keepAwake"
            :aria-label="t('settings.keepAwake')"
            size="xl"
            class="mt-0.5 shrink-0"
            @update:model-value="setKeepAwake"
          />
        </div>

        <div class="flex items-start justify-between gap-4">
          <div>
            <div class="text-sm font-medium text-default">
              {{ t('settings.lockOrientation') }}
            </div>
            <p class="mt-1 text-xs text-muted">
              {{ t('settings.lockOrientationHint') }}
            </p>
          </div>
          <USwitch
            :model-value="lockOrientation"
            :aria-label="t('settings.lockOrientation')"
            size="xl"
            class="mt-0.5 shrink-0"
            @update:model-value="setLockOrientation"
          />
        </div>
      </div>
    </PageSection>

    <PageSection :title="t('settings.sensors')">
      <div class="flex flex-col gap-5 px-4 pt-1">
        <div>
          <div class="mb-2 text-sm font-medium text-default">
            {{ t('settings.chartWindow') }}
          </div>
          <div role="group" :aria-label="t('settings.chartWindow')">
            <UTabs
              :model-value="chartWindow"
              :items="chartWindowOptions"
              :content="false"
              size="sm"
              :ui="tabsUi(3)"
              @update:model-value="setWindow"
            />
          </div>
          <p class="mt-2 text-xs text-muted">
            {{ t('settings.chartWindowHint') }}
          </p>
        </div>

        <div>
          <div class="mb-2 text-sm font-medium text-default">
            {{ t('settings.samplingRate') }}
          </div>
          <div role="group" :aria-label="t('settings.samplingRate')">
            <UTabs
              :model-value="samplingRate"
              :items="samplingRateOptions"
              :content="false"
              size="sm"
              :ui="tabsUi(3)"
              @update:model-value="setSampling"
            />
          </div>
          <p class="mt-2 text-xs text-muted">
            <span class="font-mono tabular-nums">{{ samplingFrequency }} Hz</span>
            <span> · {{ samplingHint }}</span>
          </p>
        </div>

        <div class="flex items-start justify-between gap-4">
          <div>
            <div class="text-sm font-medium text-default">
              {{ t('settings.demoMode') }}
            </div>
            <p class="mt-1 text-xs text-muted">
              {{ t('settings.demoModeHint') }}
            </p>
          </div>
          <USwitch
            :model-value="demoMode"
            :aria-label="t('settings.demoMode')"
            size="xl"
            class="mt-0.5 shrink-0"
            @update:model-value="setDemoMode"
          />
        </div>
      </div>
    </PageSection>

    <PageSection :title="t('settings.about')">
      <div>
        <div class="flex min-h-12 items-center justify-between border-b border-muted px-4 text-base">
          <span class="text-default">{{ t('settings.version') }}</span>
          <span class="font-mono text-sm tabular-nums text-muted">{{ version }}</span>
        </div>
        <a
          :href="reviewUrl"
          target="_blank"
          rel="noopener noreferrer"
          class="flex min-h-12 items-center justify-between border-b border-muted px-4 text-base text-default transition-colors hover:bg-elevated"
        >
          <span>{{ t('settings.review') }}</span>
          <UIcon name="i-ph-arrow-square-out" class="size-4 text-dimmed" />
        </a>
        <NuxtLink
          to="/privacy"
          class="flex min-h-12 items-center justify-between border-b border-muted px-4 text-base text-default transition-colors last:border-b-0 hover:bg-elevated"
        >
          <span>{{ t('settings.privacy') }}</span>
          <UIcon name="i-ph-caret-right" class="size-4 text-dimmed" />
        </NuxtLink>
      </div>
    </PageSection>
  </div>
</template>
