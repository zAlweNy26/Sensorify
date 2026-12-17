<script setup lang="ts">
import type { LocationErrorKind } from '~/utils/location'

interface LocationIssue {
  icon: string
  tone: 'warning' | 'error'
  title: string
  description: string
}

definePageMeta({ titleKey: 'gps.title', parent: '/' })

const { t, locale } = useI18n()
const { unitSystem } = usePreferences()
const { status, errorKind, position, now, start } = useLocation({ watch: true })

const coords = computed(() => position.value?.coords ?? null)

function issueFor(kind: LocationErrorKind | null): LocationIssue {
  if (kind === 'timeout') {
    return {
      icon: 'i-ph-timer',
      tone: 'error',
      title: t('gps.timeout'),
      description: t('gps.timeoutHint'),
    }
  }
  if (kind === 'unavailable') {
    return {
      icon: 'i-ph-map-pin-slash',
      tone: 'error',
      title: t('gps.unavailable'),
      description: t('gps.unavailableHint'),
    }
  }
  return {
    icon: 'i-ph-warning-circle',
    tone: 'error',
    title: t('common.errorTitle'),
    description: t('gps.errorHint'),
  }
}

const issue = computed<LocationIssue | null>(() => {
  if (status.value === 'denied') {
    return {
      icon: 'i-ph-lock',
      tone: 'warning',
      title: t('gps.permissionDenied'),
      description: t('gps.permissionHint'),
    }
  }
  if (status.value === 'disabled') {
    return {
      icon: 'i-ph-map-pin-slash',
      tone: 'warning',
      title: t('gps.locationDisabled'),
      description: t('gps.locationDisabledHint'),
    }
  }
  if (status.value === 'error')
    return issueFor(errorKind.value)
  return null
})

const live = computed(() => {
  if (status.value === 'ready') {
    return {
      icon: 'i-ph-broadcast',
      class: 'text-app-ok',
      label: t('gps.live'),
    }
  }
  if (status.value === 'waiting') {
    return {
      icon: 'i-ph-spinner-gap',
      class: 'text-app-warn',
      label: t('gps.waiting'),
    }
  }
  return {
    icon: 'i-ph-warning-circle',
    class: 'text-app-danger',
    label: issue.value?.title ?? t('gps.unavailable'),
  }
})

function shareReading(): ShareReading {
  const current = coords.value
  return {
    value: formatCoordinates(current?.latitude, current?.longitude, locale.value),
    rows: [
      {
        label: t('gps.accuracy'),
        value: formatDistance(current?.accuracy, locale.value, unitSystem.value),
      },
      {
        label: t('gps.altitude'),
        value: formatDistance(current?.altitude, locale.value, unitSystem.value),
      },
      {
        label: t('gps.speed'),
        value: formatSpeed(current?.speed, locale.value, unitSystem.value),
      },
    ],
    time: position.value?.timestamp,
  }
}
</script>

<template>
  <div class="flex w-full flex-col gap-5">
    <span class="sr-only" role="status" aria-live="polite">
      {{ status === 'ready' || status === 'waiting' ? live.label : '' }}
    </span>
    <div v-if="status === 'loading'" class="space-y-2">
      <USkeleton class="h-44 w-full rounded-lg" />
      <USkeleton class="h-5 w-2/3" />
      <USkeleton class="h-24 w-full" />
    </div>

    <StatePanel
      v-else-if="issue && !coords"
      v-bind="issue"
      @retry="start"
    />

    <StatePanel
      v-else-if="!coords"
      icon="i-ph-crosshair"
      :title="t('gps.waiting')"
      :description="t('gps.waitingHint')"
    />

    <template v-else>
      <PageSection :title="t('gps.mapTitle')">
        <template #aside>
          <div class="flex items-center gap-2">
            <UBadge :icon="live.icon" :class="live.class">
              {{ live.label }}
            </UBadge>
            <ShareButton :title="t('gps.title')" :reading="shareReading" />
          </div>
        </template>
        <LocationMap :latitude="coords.latitude" :longitude="coords.longitude" />
      </PageSection>

      <UAlert
        v-if="issue"
        :color="issue.tone"
        variant="subtle"
        orientation="horizontal"
        :icon="issue.icon"
        :title="issue.title"
        :description="issue.description"
        :actions="[{ label: t('common.retry'), color: 'neutral', variant: 'outline', size: 'sm', class: 'min-h-10', onClick: start }]"
        :ui="{ title: 'text-sm font-medium', description: 'mt-0.5 text-sm' }"
      />

      <div class="grid grid-cols-1 items-start gap-x-4 gap-y-5 md:grid-cols-2">
        <PageSection :title="t('gps.coordinates')">
          <DefRow :label="t('gps.latitude')" :value="formatCoordinate(coords.latitude, locale, 6)" mono />
          <DefRow :label="t('gps.longitude')" :value="formatCoordinate(coords.longitude, locale, 6)" mono />
          <DefRow :label="t('gps.dms')">
            <template #value>
              <span class="flex flex-wrap justify-end gap-x-2">
                <span>{{ formatDms(coords.latitude, locale, 'latitude') }}</span>
                <span>{{ formatDms(coords.longitude, locale, 'longitude') }}</span>
              </span>
            </template>
          </DefRow>
          <DefRow :label="t('gps.lastUpdate')" :value="formatFixTime(position?.timestamp, locale)" mono />
          <DefRow :label="t('gps.fixAge')" :value="formatFixAge(position?.timestamp, now, locale)" />
        </PageSection>

        <PageSection :title="t('gps.readings')">
          <DefRow :label="t('gps.accuracy')" :value="formatDistance(coords.accuracy, locale, unitSystem)" mono />
          <DefRow :label="t('gps.altitude')" :value="formatDistance(coords.altitude, locale, unitSystem)" mono />
          <DefRow :label="t('gps.altitudeAccuracy')" :value="formatDistance(coords.altitudeAccuracy, locale, unitSystem)" mono />
          <DefRow :label="t('gps.speed')" :value="formatSpeed(coords.speed, locale, unitSystem)" mono />
        </PageSection>
      </div>
    </template>
  </div>
</template>
