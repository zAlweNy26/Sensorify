<script setup lang="ts">
import type { PluginListenerHandle } from '@capacitor/core'
import type { RuntimeInfo, SystemInformation } from '@danyalwe/capacitor-systeminfo'
import { SystemInfo } from '@danyalwe/capacitor-systeminfo'

const { t, locale } = useI18n()
const { demoMode } = usePreferences()
const demo = computed(() => demoMode.value || isDemoMode())

const status = ref<'loading' | 'ready' | 'error'>('loading')
const errorMessage = ref('')
const infos = ref<SystemInformation>()
const runtime = ref<RuntimeInfo>()

const ramPercent = computed<number | null>(() => {
  if (!infos.value?.totalRAM || !runtime.value)
    return null

  return (runtime.value.usedRAM / infos.value.totalRAM) * 100
})

const storagePercent = computed<number | null>(() => {
  if (!infos.value?.totalHDD || !runtime.value)
    return null

  return (runtime.value.usedHDD / infos.value.totalHDD) * 100
})

const sdPercent = computed<number | null>(() => {
  if (!infos.value?.totalSD || !runtime.value)
    return null

  return (runtime.value.usedSD / infos.value.totalSD) * 100
})

const cpuClusters = computed(() =>
  (infos.value?.cpuCores?.maxFreq ?? []).map(cluster => ({
    cores: cluster.cores,
    label: formatFrequency(cluster.freq * 1000, locale.value),
  })),
)

const softwareValue = computed(() => {
  const data = infos.value
  if (!data)
    return null

  return data.sdkName
    ? `${data.sdkName} ${data.sdkVersion ?? ''}`.trim()
    : data.sdkVersion?.toString()
})

function featureLabel(feature: string): string {
  const key = `features.${feature}`
  const translated = t(key)
  return translated === key
    ? feature
    : translated
}

let handle: PluginListenerHandle | null = null
let started = false

async function cleanup() {
  const current = handle
  handle = null
  if (current)
    await current.remove().catch(() => {})
  if (started) {
    started = false
    await SystemInfo.stop().catch(() => {})
  }
}

async function load() {
  status.value = 'loading'
  errorMessage.value = ''
  await cleanup()

  try {
    if (demo.value) {
      infos.value = demoSystemInfo()
      runtime.value = demoRuntime()
      status.value = 'ready'
      return
    }

    infos.value = await SystemInfo.getInfos()
    handle = await SystemInfo.addListener('runtimeChange', (data) => {
      runtime.value = data
    })
    await SystemInfo.start()
    started = true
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

onBeforeUnmount(() => {
  void cleanup()
})
</script>

<template>
  <div>
    <div v-if="status === 'loading'" class="space-y-2">
      <USkeleton class="h-3 w-1/4" />
      <USkeleton class="h-9 w-full" />
      <USkeleton class="h-9 w-full" />
      <USkeleton class="h-9 w-full" />
    </div>

    <StatePanel
      v-else-if="status === 'error'"
      icon="i-ph-warning-circle"
      tone="error"
      :title="t('common.errorTitle')"
      :description="errorMessage"
    >
      <template #action>
        <UButton color="primary" size="sm" class="min-h-11" @click="load">
          {{ t('common.retry') }}
        </UButton>
      </template>
    </StatePanel>

    <div v-else-if="infos" class="grid grid-cols-1 items-start gap-x-4 gap-y-5 md:grid-cols-2">
      <PageSection :title="t('system.resources')" class="md:col-span-2">
        <div class="space-y-3.5 pt-1">
          <div>
            <div class="flex items-baseline justify-between gap-3 text-sm">
              <span class="text-muted">{{ t('system.ram') }}</span>
              <span class="font-mono tabular-nums text-default">
                {{ formatBytes(runtime?.usedRAM, locale) }} / {{ formatBytes(infos.totalRAM, locale) }}
              </span>
            </div>
            <MeterBar class="mt-1.5" :value="ramPercent" :label="t('system.ram')" />
          </div>
          <div>
            <div class="flex items-baseline justify-between gap-3 text-sm">
              <span class="text-muted">{{ t('system.storage') }}</span>
              <span class="font-mono tabular-nums text-default">
                {{ formatBytes(runtime?.usedHDD, locale) }} / {{ formatBytes(infos.totalHDD, locale) }}
              </span>
            </div>
            <MeterBar class="mt-1.5" :value="storagePercent" :label="t('system.storage')" />
          </div>
          <div v-if="infos.totalSD">
            <div class="flex items-baseline justify-between gap-3 text-sm">
              <span class="text-muted">{{ t('system.sd') }}</span>
              <span class="font-mono tabular-nums text-default">
                {{ formatBytes(runtime?.usedSD, locale) }} / {{ formatBytes(infos.totalSD, locale) }}
              </span>
            </div>
            <MeterBar class="mt-1.5" :value="sdPercent" :label="t('system.sd')" />
          </div>
        </div>
      </PageSection>

      <PageSection :title="t('system.device')">
        <div>
          <DefRow :label="t('system.brand')" :value="infos.brandName" />
          <DefRow :label="t('system.model')" :value="infos.modelID" mono />
          <DefRow :label="t('system.modelCode')" :value="infos.modelCodeName" mono />
          <DefRow :label="t('system.manufacturer')" :value="infos.manufacturer" />
          <DefRow :label="t('system.board')" :value="infos.boardName" mono />
          <DefRow :label="t('system.deviceId')" :value="infos.deviceID" mono />
          <DefRow :label="t('system.timezone')" :value="infos.timezone" mono />
        </div>
      </PageSection>

      <PageSection :title="t('system.software')">
        <div>
          <DefRow :label="t('system.os')" :value="infos.osName" />
          <DefRow :label="t('system.osVersion')" :value="infos.osVersion" mono />
          <DefRow :label="t('system.sdk')" :value="softwareValue" mono />
          <DefRow :label="t('system.securityPatch')" :value="infos.securityPatch" mono />
          <DefRow :label="t('system.uiVersion')" :value="infos.uiVersion" mono />
          <DefRow :label="t('system.bootloader')" :value="infos.bootloaderVersion" mono />
          <DefRow :label="t('system.abis')" :value="infos.supportedABIs?.join(', ')" mono />
          <DefRow :label="t('system.locales')" :value="infos.locales?.join(', ')" mono />
        </div>
      </PageSection>

      <PageSection :title="t('system.processor')">
        <div>
          <DefRow :label="t('system.cpu')" :value="infos.cpuModel" />
          <DefRow :label="t('system.cores')" :value="infos.totalCores" mono />
          <DefRow
            v-for="cluster in cpuClusters"
            :key="cluster.label"
            :label="t('system.cluster')"
            :value="`${$n(cluster.cores, { key: 'compact', maximumFractionDigits: 0 })} × ${cluster.label}`"
            mono
          />
        </div>
      </PageSection>

      <PageSection :title="t('system.features')" class="md:col-span-2">
        <div class="flex flex-wrap gap-1.5 pt-1">
          <UBadge
            v-for="feature in infos.features"
            :key="feature"
            color="neutral"
            variant="outline"
            size="lg"
            class="rounded-full px-2.5 py-1 text-sm text-muted ring-muted"
          >
            {{ featureLabel(feature) }}
          </UBadge>
        </div>
      </PageSection>
    </div>
  </div>
</template>
