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
        <div class="mt-5 grid grid-cols-2 gap-3 xs:grid-cols-3 sm:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
          <USkeleton v-for="index in 6" :key="index" class="h-32 rounded-lg" />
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
        <PageSection :title="t('missing.title')">
          <template #aside>
            <span class="flex items-center gap-2">
              <span class="text-sm text-muted">{{ missing.length }}</span>
              <DemoBadge />
            </span>
          </template>

          <SensorGrid :sensors="missing" base-path="/missing" />
        </PageSection>
      </div>
    </PageState>
  </div>
</template>
