<script setup lang="ts">
import type { LocationErrorKind } from '~/utils/location'
import { useLocation } from '~/composables/useLocation'
import { formatCoordinate, formatDistance, formatDms, formatFixAge, formatFixTime, formatSpeed } from '~/utils/location'

type IssueTone = 'warning' | 'error'

interface LocationIssue {
  icon: string
  tone: IssueTone
  title: string
  description: string
}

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

const waitingPanel = computed(() => ({
  icon: 'i-ph-crosshair',
  tone: 'muted' as const,
  title: t('gps.waiting'),
  description: t('gps.waitingHint'),
}))

const liveIcon = computed(() => {
  if (status.value === 'ready')
    return 'i-ph-broadcast'
  if (status.value === 'waiting')
    return 'i-ph-spinner-gap'
  return 'i-ph-warning-circle'
})

const liveTone = computed(() => {
  if (status.value === 'ready')
    return 'text-app-ok'
  if (status.value === 'waiting')
    return 'text-app-warn'
  return 'text-app-danger'
})

const liveLabel = computed(() => {
  if (status.value === 'ready')
    return t('gps.live')
  if (status.value === 'waiting')
    return t('gps.waiting')
  return issue.value?.title ?? t('gps.unavailable')
})

function retry() {
  void start()
}
</script>

<template>
  <div class="flex w-full flex-col gap-5">
    <span class="sr-only" role="status" aria-live="polite">
      {{ status === 'ready' || status === 'waiting' ? liveLabel : '' }}
    </span>
    <div v-if="status === 'loading'" class="space-y-2">
      <USkeleton class="h-44 w-full rounded-lg" />
      <USkeleton class="h-5 w-2/3" />
      <USkeleton class="h-24 w-full" />
    </div>

    <StatePanel
      v-else-if="!coords"
      :icon="issue?.icon ?? waitingPanel.icon"
      :tone="issue?.tone ?? waitingPanel.tone"
      :title="issue?.title ?? waitingPanel.title"
      :description="issue?.description ?? waitingPanel.description"
    >
      <template v-if="issue" #action>
        <UButton color="primary" size="sm" class="min-h-11" @click="retry">
          {{ t('common.retry') }}
        </UButton>
      </template>
    </StatePanel>

    <template v-else>
      <PageSection :title="t('gps.mapTitle')">
        <template #aside>
          <UBadge
            color="neutral"
            variant="outline"
            size="md"
            :icon="liveIcon"
            class="rounded-full font-medium ring-muted"
            :class="liveTone"
          >
            {{ liveLabel }}
          </UBadge>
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
        :actions="[{ label: t('common.retry'), color: 'neutral', variant: 'outline', size: 'sm', class: 'min-h-11', onClick: retry }]"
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
          <DefRow :label="t('gps.lastUpdate')" :value="formatFixTime(position.timestamp, locale)" mono />
          <DefRow :label="t('gps.fixAge')" :value="formatFixAge(position.timestamp, now, locale)" />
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
