<script setup lang="ts">
definePageMeta({ titleKey: 'system.title', parent: '/' })

const { t, locale } = useI18n()
const { infos, usage, status, errorMessage, reload } = useSystem()

const meters = computed(() => {
  const { ram, storage, sd } = usage.value
  return [
    {
      label: t('system.ram'),
      ...ram,
    },
    {
      label: t('system.storage'),
      ...storage,
    },
    ...(sd.total
      ? [
          {
            label: t('system.sd'),
            ...sd,
          },
        ]
      : []),
  ]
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

/** Leaves out the device ID: it identifies the user. */
function shareReading(): ShareReading {
  const data = infos.value
  return {
    value: cleanValue(data?.modelID),
    rows: [
      {
        label: t('system.os'),
        value: [data?.osName, data?.osVersion].filter(Boolean).join(' '),
      },
      {
        label: t('system.cpu'),
        value: data?.cpuModel,
      },
      ...meters.value.map(meter => ({
        label: meter.label,
        value: `${formatBytes(meter.used, locale.value)} / ${formatBytes(meter.total, locale.value)}`,
      })),
    ],
  }
}
</script>

<template>
  <PageState :status="status" :error="errorMessage" @retry="reload">
    <div v-if="infos" class="grid grid-cols-1 items-start gap-x-4 gap-y-5 md:grid-cols-2">
      <PageSection :title="t('system.resources')" class="md:col-span-2">
        <template #aside>
          <ShareButton :title="t('system.title')" :reading="shareReading" />
        </template>
        <div class="space-y-3.5 pt-1">
          <div v-for="meter in meters" :key="meter.label">
            <div class="flex items-baseline justify-between gap-3 text-sm">
              <span class="text-muted">{{ meter.label }}</span>
              <span class="font-mono text-default tabular-nums">
                {{ formatBytes(meter.used, locale) }} / {{ formatBytes(meter.total, locale) }}
              </span>
            </div>
            <MeterBar class="mt-1.5" :value="meter.percent" :label="meter.label" />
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
          <DefRow :label="t('system.securityPatch')" :value="formatPatchDate(infos.securityPatch, locale)" mono />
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
            :value="`${$n(cluster.cores, 'integer')} × ${cluster.label}`"
            mono
          />
        </div>
      </PageSection>

      <PageSection :title="t('system.features')" class="md:col-span-2">
        <div class="flex flex-wrap gap-1.5 pt-1">
          <UBadge v-for="feature in infos.features" :key="feature" size="lg">
            {{ t(`features.${feature}`, feature) }}
          </UBadge>
        </div>
      </PageSection>
    </div>
  </PageState>
</template>
