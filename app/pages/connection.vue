<script setup lang="ts">
definePageMeta({ titleKey: 'connection.title', parent: '/' })

const { t, n, locale } = useI18n()
const { data, permissionDenied, status, errorMessage, reload } = useConnection({ askPermission: true })

const network = computed(() => data.value.network)
const wifi = computed(() => network.value?.wifi)
const cellular = computed(() => network.value?.cellular)
const link = computed(() => network.value?.link)
const traffic = computed(() => network.value?.traffic)

const headline = computed(() => {
  if (!network.value)
    return '—'

  const type = network.value.type
  if (type === 'none' || type === 'unknown' || type === 'other') {
    return network.value.online
      ? t('connection.online')
      : t('connection.offline')
  }

  return t(`connection.type.${type}`, type)
})

const chips = computed(() => {
  const current = network.value
  if (!current)
    return []

  return [
    {
      show: current.online,
      label: t('connection.online'),
      icon: 'i-ph-check-circle-fill',
      class: 'text-app-ok',
    },
    {
      show: !current.online,
      label: t('connection.offline'),
      icon: 'i-ph-x-circle',
      class: 'text-app-danger',
    },
    {
      show: current.validated,
      label: t('connection.verified'),
      icon: 'i-ph-shield-check',
      class: 'text-app-ok',
    },
    {
      show: current.metered,
      label: t('connection.metered'),
      icon: 'i-ph-gauge',
      class: 'text-app-warn',
    },
    {
      show: current.roaming,
      label: t('connection.roaming'),
      icon: 'i-ph-globe-hemisphere-west',
      class: 'text-app-warn',
    },
    {
      show: current.captivePortal,
      label: t('connection.captivePortal'),
      icon: 'i-ph-warning-circle',
      class: 'text-app-danger',
    },
    {
      show: current.saveData,
      label: t('connection.dataSaver'),
      icon: 'i-ph-database',
      class: 'text-muted',
    },
    {
      show: current.airplaneMode,
      label: t('connection.airplaneMode'),
      icon: 'i-ph-airplane',
      class: 'text-muted',
    },
  ].filter(chip => chip.show)
})

const ipv4 = computed(() =>
  link.value?.ipAddresses?.filter(address => !address.includes(':')) ?? [],
)

const ipv6 = computed(() =>
  link.value?.ipAddresses?.filter(address => address.includes(':')) ?? [],
)

function quantity(value: number | undefined, unit: string): string {
  return value === undefined
    ? '—'
    : `${n(value, 'integer')} ${unit}`
}

/** Leaves out the network name, the addresses and the SIM details: they identify the user. */
function shareReading(): ShareReading {
  const wifiName = t('connection.wifi')
  const cellularName = t('connection.cellular')
  return {
    value: headline.value,
    rows: [
      {
        label: `${wifiName} · ${t('connection.signal')}`,
        value: quantity(wifi.value?.rssi, 'dBm'),
      },
      {
        label: `${wifiName} · ${t('connection.frequency')}`,
        value: formatFrequency(wifi.value?.frequency
          ? wifi.value.frequency * 1e6
          : undefined, locale.value),
      },
      {
        label: `${wifiName} · ${t('connection.linkSpeed')}`,
        value: quantity(wifi.value?.linkSpeed, 'Mbps'),
      },
      {
        label: `${cellularName} · ${t('connection.generation')}`,
        value: cellular.value?.generation?.toUpperCase(),
      },
      {
        label: `${cellularName} · ${t('connection.signal')}`,
        value: quantity(cellular.value?.signalDbm, 'dBm'),
      },
    ],
  }
}
</script>

<template>
  <PageState :status="status" :error="errorMessage" @retry="reload">
    <template #loading>
      <div class="space-y-2">
        <USkeleton class="h-10 w-32" />
        <USkeleton class="h-5 w-2/3" />
        <USkeleton class="h-24 w-full" />
      </div>
    </template>

    <div>
      <div class="flex items-center justify-between gap-3">
        <div class="font-mono text-4xl leading-none font-semibold tracking-tight text-primary tabular-nums">
          {{ headline }}
        </div>
        <ShareButton :title="t('connection.title')" :reading="shareReading" :disabled="!network" />
      </div>
      <div v-if="chips.length > 0" class="mt-2.5 flex flex-wrap gap-1.5">
        <UBadge
          v-for="chip in chips"
          :key="chip.label"
          :icon="chip.icon"
          :class="chip.class"
        >
          {{ chip.label }}
        </UBadge>
      </div>

      <UAlert
        v-if="permissionDenied"
        color="warning"
        variant="subtle"
        orientation="horizontal"
        icon="i-ph-lock"
        :title="t('common.permissionDenied')"
        :description="t('connection.permissionHint')"
        :actions="[{ label: t('common.retry'), color: 'neutral', variant: 'outline', size: 'sm', class: 'min-h-10', onClick: reload }]"
        class="mt-3"
        :ui="{ title: 'text-sm font-medium', description: 'mt-0.5 text-sm' }"
      />
    </div>

    <div class="mt-5 grid grid-cols-1 items-start gap-x-4 gap-y-5 md:grid-cols-2">
      <PageSection v-if="wifi" :title="t('connection.wifi')">
        <div>
          <DefRow :label="t('connection.ssid')" :value="wifi.ssid || (wifi.hidden ? t('connection.hidden') : undefined)" />
          <DefRow :label="t('connection.signal')" mono>
            <template #value>
              <span>{{ quantity(wifi.rssi, 'dBm') }}</span>
              <SignalBars :level="wifi.signalLevel" />
            </template>
          </DefRow>
          <DefRow :label="t('connection.frequency')" :value="formatFrequency(wifi.frequency ? wifi.frequency * 1e6 : undefined, locale)" mono />
          <DefRow :label="t('connection.linkSpeed')" :value="quantity(wifi.linkSpeed, 'Mbps')" mono />
          <DefRow :label="t('connection.standard')" :value="wifi.standard && t(`connection.wifiStandard.${wifi.standard}`, wifi.standard)" />
          <DefRow :label="t('connection.security')" :value="wifi.securityType && t(`connection.security.${wifi.securityType}`, wifi.securityType)" />
          <DefRow :label="t('connection.bssid')" :value="wifi.bssid" mono />
        </div>
      </PageSection>

      <PageSection v-if="cellular" :title="t('connection.cellular')">
        <div>
          <DefRow :label="t('connection.operator')" :value="cellular.operatorName" />
          <DefRow :label="t('connection.generation')" :value="cellular.generation?.toUpperCase()" mono />
          <DefRow :label="t('connection.signal')" mono>
            <template #value>
              <span>{{ quantity(cellular.signalDbm, 'dBm') }}</span>
              <SignalBars :level="cellular.signalLevel" />
            </template>
          </DefRow>
          <DefRow :label="t('connection.operatorCode')" :value="cellular.operatorCode" mono />
          <DefRow :label="t('connection.country')" :value="cellular.countryIso" mono />
        </div>
      </PageSection>

      <PageSection v-if="link" :title="t('connection.link')">
        <div>
          <DefRow :label="t('connection.ipv4')" :value="ipv4.join(', ')" mono />
          <DefRow :label="t('connection.ipv6')" :value="ipv6.join(', ')" mono />
          <DefRow :label="t('connection.interface')" :value="link.interfaceName" mono />
          <DefRow :label="t('connection.dns')" :value="link.dnsServers?.join(', ')" mono />
          <DefRow :label="t('connection.mtu')" :value="quantity(link.mtu, 'B')" mono />
          <DefRow :label="t('connection.proxy')" :value="link.proxy" mono />
        </div>
      </PageSection>

      <PageSection v-if="traffic" :title="t('connection.traffic')" :aside="t('connection.sinceBoot')">
        <div>
          <DefRow :label="t('connection.received')" :value="formatBytes(traffic.rxBytes, locale)" mono />
          <DefRow :label="t('connection.transmitted')" :value="formatBytes(traffic.txBytes, locale)" mono />
          <DefRow :label="t('connection.mobileReceived')" :value="formatBytes(traffic.mobileRxBytes, locale)" mono />
          <DefRow :label="t('connection.mobileTransmitted')" :value="formatBytes(traffic.mobileTxBytes, locale)" mono />
        </div>
      </PageSection>

      <PageSection :title="t('connection.sims')" :aside="data.sims.length > 0 ? String(data.sims.length) : undefined">
        <div v-if="data.sims.length > 0" class="space-y-4">
          <div v-for="(sim, index) in data.sims" :key="index">
            <div class="mb-1 flex items-center gap-2">
              <UIcon name="i-ph-sim-card" class="size-4 text-muted" />
              <span class="text-sm font-medium text-muted">
                {{ t('connection.sim', { index: index + 1 }) }}
              </span>
              <span v-if="sim.slotIndex !== undefined" class="text-sm text-dimmed">
                {{ t('connection.slot', { slot: sim.slotIndex }) }}
              </span>
            </div>
            <div>
              <DefRow :label="t('connection.carrier')" :value="sim.carrierName" />
              <DefRow :label="t('connection.operatorCode')" :value="sim.operatorCode" mono />
              <DefRow :label="t('connection.country')" :value="sim.countryIso" mono />
              <DefRow :label="t('connection.state')" :value="t(`connection.simState.${sim.state.toLowerCase()}`, sim.state.replaceAll('_', ' '))" />
              <DefRow :label="t('connection.signal')" :value="sim.signalLevel !== undefined ? `${sim.signalLevel} / 4` : undefined" mono />
            </div>
          </div>
        </div>
        <p v-else class="text-sm text-muted">
          {{ t('connection.noSim') }}
        </p>
      </PageSection>
    </div>
  </PageState>
</template>
