<script setup lang="ts">
import type { SamplingRate, UnitSystem } from '~/utils/settings'

definePageMeta({ titleKey: 'settings.title' })

const { t, locales, locale, setLocale, n } = useI18n()
const colorMode = useColorMode()
const runtimeConfig = useRuntimeConfig()
const { unitSystem, chartWindow, samplingRate, keepAwake, lockOrientation, chartStats } = usePreferences()
const chartWindows = useChartWindows()
const { privacyOptionsRequired, showPrivacyOptions } = useAds()

const reviewUrl = 'https://play.google.com/store/apps/details?id=it.alwe.sensorify'
const version = computed(() => String(runtimeConfig.public.appVersion ?? ''))
const linkRowClass = 'flex min-h-12 w-full items-center justify-between border-b border-muted text-left text-base text-default transition-colors last:border-b-0 hover:bg-elevated'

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

const unitOptions = computed<{ value: UnitSystem, label: string }[]>(() => [
  {
    value: 'metric',
    label: t('settings.metric'),
  },
  {
    value: 'imperial',
    label: t('settings.imperial'),
  },
])

const samplingRateOptions = computed<{ value: SamplingRate, label: string, hint: string }[]>(() => [
  {
    value: 'fast',
    label: t('settings.samplingFast'),
    hint: t('settings.samplingFastHint'),
  },
  {
    value: 'balanced',
    label: t('settings.samplingBalanced'),
    hint: t('settings.samplingBalancedHint'),
  },
  {
    value: 'saver',
    label: t('settings.samplingSaver'),
    hint: t('settings.samplingSaverHint'),
  },
])

const activeUnits = computed(() => CONVERTIBLE_UNITS.map(unit => getDisplayUnit(unit, unitSystem.value)))

const samplingFrequency = computed(() => n(1000 / SAMPLING_RATE_INTERVALS[samplingRate.value], 'integer'))
const samplingHint = computed(() => samplingRateOptions.value.find(option => option.value === samplingRate.value)?.hint)

// The tabs emit twice per tap, and a second call would restart the fade.
let requestedTheme = colorMode.preference

function setTheme(preference: string) {
  if (preference === requestedTheme)
    return
  requestedTheme = preference

  const apply = () => {
    colorMode.preference = preference
    return nextTick()
  }

  if (document.startViewTransition)
    document.startViewTransition(apply)
  else
    void apply()
}
</script>

<template>
  <div class="grid w-full grid-cols-1 items-start gap-x-4 gap-y-5 md:grid-cols-2">
    <PageSection :title="t('settings.display')" class="md:row-span-2">
      <div class="flex flex-col gap-5 pt-1">
        <SettingTabs
          :model-value="colorMode.preference"
          :label="t('settings.appearance')"
          :options="appearance"
          @update:model-value="setTheme"
        />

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
              item: 'min-h-12 gap-2 px-3 py-2.5 text-base',
            }"
            @update:model-value="setLocale"
          />
        </div>

        <SettingTabs v-model="unitSystem" :label="t('settings.units')" :options="unitOptions">
          <p class="mt-2 flex flex-wrap gap-x-2 font-mono text-xs text-muted tabular-nums">
            <span v-for="unit in activeUnits" :key="unit">{{ unit }}</span>
          </p>
        </SettingTabs>

        <USwitch v-model="keepAwake" :label="t('settings.keepAwake')" :description="t('settings.keepAwakeHint')" />

        <USwitch v-model="lockOrientation" :label="t('settings.lockOrientation')" :description="t('settings.lockOrientationHint')" />
      </div>
    </PageSection>

    <PageSection :title="t('settings.sensors')">
      <div class="flex flex-col gap-5 pt-1">
        <SettingTabs v-model="chartWindow" :label="t('settings.chartWindow')" :options="chartWindows">
          <p class="mt-2 text-xs text-muted">
            {{ t('settings.chartWindowHint') }}
          </p>
        </SettingTabs>

        <USwitch v-model="chartStats" :label="t('settings.chartStats')" :description="t('settings.chartStatsHint')" />

        <SettingTabs v-model="samplingRate" :label="t('settings.samplingRate')" :options="samplingRateOptions">
          <p class="mt-2 flex flex-wrap gap-x-2 text-xs text-muted">
            <span class="font-mono tabular-nums">{{ samplingFrequency }} Hz</span>
            <span>{{ samplingHint }}</span>
          </p>
        </SettingTabs>
      </div>
    </PageSection>

    <PageSection :title="t('settings.about')">
      <div>
        <div class="flex min-h-12 items-center justify-between border-b border-muted text-base">
          <span class="text-default">{{ t('settings.version') }}</span>
          <span class="font-mono text-sm text-muted tabular-nums">{{ version }}</span>
        </div>
        <ULink
          :href="reviewUrl"
          target="_blank"
          rel="noopener noreferrer"
          :class="linkRowClass"
        >
          <span>{{ t('settings.review') }}</span>
          <UIcon name="i-ph-arrow-square-out" class="size-4 text-dimmed" />
        </ULink>
        <NuxtLink
          to="/privacy"
          :class="linkRowClass"
        >
          <span>{{ t('settings.privacy') }}</span>
          <UIcon name="i-ph-caret-right" class="size-4 text-dimmed" />
        </NuxtLink>
        <button
          v-if="privacyOptionsRequired"
          type="button"
          :class="linkRowClass"
          @click="showPrivacyOptions"
        >
          <span>{{ t('settings.adPrivacy') }}</span>
          <UIcon name="i-ph-caret-right" class="size-4 text-dimmed" />
        </button>
      </div>
    </PageSection>
  </div>
</template>
