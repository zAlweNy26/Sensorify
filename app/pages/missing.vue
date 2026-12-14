<script setup lang="ts">
import type { SensorType } from '@danyalwe/capacitor-sensors'
import { Sensors } from '@danyalwe/capacitor-sensors'

const { t } = useI18n()
const status = ref<'loading' | 'ready' | 'error'>('loading')
const errorMessage = ref('')
const missing = ref<SensorMeta[]>([])
const demo = isDemoMode()

async function load() {
  status.value = 'loading'
  errorMessage.value = ''

  try {
    const types = new Set<SensorType>(
      demo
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
  <div class="pb-6">
    <p class="px-4 pt-4 text-[12.5px] leading-relaxed text-muted">
      {{ t('missing.description') }}
    </p>

    <div v-if="status === 'loading'" class="pt-2">
      <div v-for="index in 5" :key="index" class="flex items-center gap-3 px-4 py-2.5">
        <USkeleton class="size-[34px] rounded-[9px]" />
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
        <UButton color="neutral" variant="outline" size="sm" @click="load">
          {{ t('common.retry') }}
        </UButton>
      </template>
    </StatePanel>

    <StatePanel
      v-else-if="missing.length === 0"
      icon="i-ph-check-circle"
      tone="success"
      :title="t('missing.allAvailable')"
      :description="t('missing.allAvailableHint')"
    />

    <PageSection v-else :title="t('missing.title')" :aside="`${missing.length}`">
      <div>
        <div
          v-for="sensor in missing"
          :key="sensor.key"
          class="flex min-h-[56px] items-center gap-3 border-b border-muted px-4 last:border-b-0"
        >
          <span class="flex size-[34px] shrink-0 items-center justify-center rounded-[9px] bg-muted text-dimmed">
            <UIcon :name="sensor.icon" class="size-[17px]" />
          </span>
          <span class="min-w-0 flex-1">
            <span class="block truncate text-[14.5px] font-medium text-default">
              {{ t(`sensors.${sensor.key}.title`) }}
            </span>
            <span class="mt-0.5 block truncate text-[11.5px] text-muted">
              {{ t(`sensors.${sensor.key}.description`) }}
            </span>
          </span>
          <UBadge
            color="neutral"
            variant="outline"
            size="sm"
            class="shrink-0 rounded-full px-2 py-0.5 text-[10.5px] text-dimmed ring-muted"
          >
            {{ t('missing.unavailable') }}
          </UBadge>
        </div>
      </div>
    </PageSection>
  </div>
</template>
