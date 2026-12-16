<script setup lang="ts">
import type { SensorType } from '@danyalwe/capacitor-sensors'
import { Sensors } from '@danyalwe/capacitor-sensors'

const { t } = useI18n()
const appPlatform = getAppPlatform()
const platformKeys = {
  android: 'missing.platformAndroid',
  ios: 'missing.platformIos',
  web: 'missing.platformWeb',
} as const
const status = ref<'loading' | 'ready' | 'error'>('loading')
const errorMessage = ref('')
const missing = ref<SensorMeta[]>([])
const isEmpty = computed(() => status.value === 'ready' && missing.value.length === 0)
const { demoMode } = usePreferences()
const demo = computed(() => demoMode.value || isDemoMode())

async function load() {
  status.value = 'loading'
  errorMessage.value = ''

  try {
    const types = new Set<SensorType>(
      demo.value
        ? demoAvailableTypes()
        : (await Sensors.getAvailableSensors()).sensors,
    )
    missing.value = sensorCatalog.filter(sensor => !types.has(sensor.type))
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
    <p
      class="max-w-prose text-base leading-relaxed text-muted"
      :class="isEmpty && 'mx-auto text-center'"
    >
      {{ t('missing.description', { platform: t(platformKeys[appPlatform]) }) }}
    </p>

    <div v-if="status === 'loading'" class="pt-2">
      <div v-for="index in 5" :key="index" class="flex items-center gap-3 py-2.5">
        <USkeleton class="size-9 rounded-lg" />
        <div class="flex-1 space-y-1.5">
          <USkeleton class="h-3.5 w-1/3" />
          <USkeleton class="h-2.5 w-2/3" />
        </div>
      </div>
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

    <div v-else-if="isEmpty" class="flex flex-col items-center text-center">
      <StatePanel
        icon="i-ph-check-circle"
        tone="success"
        :title="t('missing.allAvailable')"
        :description="t('missing.allAvailableHint')"
      />
    </div>

    <div v-else class="mt-5">
      <PageSection :title="t('missing.title')" :aside="`${missing.length}`">
        <div class="grid grid-cols-1 gap-x-4 lg:grid-cols-2">
          <div
            v-for="sensor in missing"
            :key="sensor.key"
            class="flex min-h-14 items-center gap-3 border-t border-muted py-3"
          >
            <span class="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-dimmed">
              <UIcon :name="sensor.icon" class="size-4" />
            </span>
            <span class="min-w-0 flex-1">
              <span class="block truncate text-base font-medium text-default">
                {{ t(`sensors.${sensor.key}.title`) }}
              </span>
              <span class="mt-0.5 line-clamp-2 text-sm text-muted">
                {{ t(`sensors.${sensor.key}.description`) }}
              </span>
            </span>
            <UBadge
              color="neutral"
              variant="outline"
              size="md"
              class="shrink-0 rounded-full text-dimmed ring-muted"
            >
              {{ t('missing.unavailable') }}
            </UBadge>
          </div>
        </div>
      </PageSection>
    </div>
  </div>
</template>
