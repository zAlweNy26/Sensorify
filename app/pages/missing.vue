<script setup lang="ts">
definePageMeta({ titleKey: 'missing.title' })

const { t } = useI18n()
const appPlatform = getAppPlatform()
const platformKeys = {
  android: 'missing.platformAndroid',
  ios: 'missing.platformIos',
  web: 'missing.platformWeb',
} as const
const { missing, status, errorMessage, reload } = useSensorCatalog()
const isEmpty = computed(() => status.value === 'ready' && missing.value.length === 0)
</script>

<template>
  <div>
    <p
      class="max-w-prose text-base leading-relaxed text-muted"
      :class="isEmpty && 'mx-auto text-center'"
    >
      {{ t('missing.description', { platform: t(platformKeys[appPlatform]) }) }}
    </p>

    <PageState :status="status" :error="errorMessage" @retry="reload">
      <template #loading>
        <div class="pt-2">
          <div v-for="index in 5" :key="index" class="flex items-center gap-3 py-2.5">
            <USkeleton class="size-9 rounded-lg" />
            <div class="flex-1 space-y-1.5">
              <USkeleton class="h-3.5 w-1/3" />
              <USkeleton class="h-2.5 w-2/3" />
            </div>
          </div>
        </div>
      </template>

      <div v-if="isEmpty" class="flex flex-col items-center text-center">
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
              <UBadge class="shrink-0 text-dimmed">
                {{ t('missing.unavailable') }}
              </UBadge>
            </div>
          </div>
        </PageSection>
      </div>
    </PageState>
  </div>
</template>
