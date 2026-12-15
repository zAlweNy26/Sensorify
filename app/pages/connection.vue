<script setup lang="ts">
import type { ConnectionData, SimData } from '@danyalwe/capacitor-connection'
import { Connection } from '@danyalwe/capacitor-connection'

const { t, locale } = useI18n()
const { demoMode } = usePreferences()
const demo = computed(() => demoMode.value || isDemoMode())

const status = ref<'loading' | 'ready' | 'error'>('loading')
const errorMessage = ref('')
const permissionDenied = ref(false)
const data = ref<ConnectionData>({ sims: [] })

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

  return connectionTypeLabel(type)
})

interface Chip {
  label: string
  icon: string
  tone: 'ok' | 'warn' | 'danger' | 'muted'
}

const chips = computed<Chip[]>(() => {
  const current = network.value
  if (!current)
    return []

  const items: Chip[] = [
    current.online
      ? {
          label: t('connection.online'),
          icon: 'i-ph-check-circle-fill',
          tone: 'ok',
        }
      : {
          label: t('connection.offline'),
          icon: 'i-ph-x-circle',
          tone: 'danger',
        },
  ]

  if (current.validated) {
    items.push({
      label: t('connection.verified'),
      icon: 'i-ph-shield-check',
      tone: 'ok',
    })
  }

  if (current.metered) {
    items.push({
      label: t('connection.metered'),
      icon: 'i-ph-gauge',
      tone: 'warn',
    })
  }

  if (current.roaming) {
    items.push({
      label: t('connection.roaming'),
      icon: 'i-ph-globe-hemisphere-west',
      tone: 'warn',
    })
  }

  if (current.captivePortal) {
    items.push({
      label: t('connection.captivePortal'),
      icon: 'i-ph-warning-circle',
      tone: 'danger',
    })
  }

  if (current.saveData) {
    items.push({
      label: t('connection.dataSaver'),
      icon: 'i-ph-database',
      tone: 'muted',
    })
  }

  if (current.airplaneMode) {
    items.push({
      label: t('connection.airplaneMode'),
      icon: 'i-ph-airplane',
      tone: 'muted',
    })
  }

  return items
})

const toneClass: Record<Chip['tone'], string> = {
  ok: 'text-app-ok',
  warn: 'text-app-warn',
  danger: 'text-app-danger',
  muted: 'text-muted',
}

const ipv4 = computed(() =>
  link.value?.ipAddresses?.filter(address => !address.includes(':')) ?? [],
)

const ipv6 = computed(() =>
  link.value?.ipAddresses?.filter(address => address.includes(':')) ?? [],
)

function connectionTypeLabel(type: string): string {
  const key = `connection.type.${type}`
  const translated = t(key)
  return translated === key
    ? type
    : translated
}

function wifiStandardLabel(value: string): string {
  const labels: Record<string, string> = {
    legacy: 'Legacy',
    wifi4: 'Wi-Fi 4',
    wifi5: 'Wi-Fi 5',
    wifi6: 'Wi-Fi 6',
    wifi60ghz: 'Wi-Fi 6E',
    wifi7: 'Wi-Fi 7',
    unknown: '—',
  }
  return labels[value] ?? value
}

function securityLabel(value: string): string {
  const labels: Record<string, string> = {
    open: 'Open',
    wep: 'WEP',
    psk: 'WPA-PSK',
    eap: 'WPA-Enterprise',
    sae: 'WPA3-SAE',
    owe: 'OWE',
    wapi_psk: 'WAPI-PSK',
    wapi_cert: 'WAPI-Cert',
    eap_wpa3_enterprise: 'WPA3-Enterprise',
    eap_wpa3_enterprise_192: 'WPA3-Enterprise 192',
    unknown: '—',
    other: '—',
  }
  return labels[value] ?? value
}

function simStateLabel(sim: SimData): string {
  const key = `connection.simState.${sim.state.toLowerCase()}`
  const translated = t(key)
  return translated === key
    ? sim.state.replaceAll('_', ' ')
    : translated
}

function signalBars(level?: number): number {
  if (level === undefined || !Number.isFinite(level))
    return 0

  return Math.max(0, Math.min(4, Math.round(level)))
}

async function load() {
  status.value = 'loading'
  errorMessage.value = ''

  try {
    if (demo.value) {
      data.value = demoConnectionData()
      permissionDenied.value = false
      status.value = 'ready'
      return
    }

    const permission = await Connection.requestPermissions().catch(() => null)
    permissionDenied.value = permission?.connection === 'denied'

    data.value = await Connection.getInfos()
    await Connection.addListener('connectionChange', (next) => {
      data.value = next
    })
    await Connection.start()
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

onBeforeUnmount(async () => {
  if (demo.value)
    return

  try {
    await Connection.stop()
    await Connection.removeAllListeners()
  }
  catch {
    // Ignore teardown failures.
  }
})
</script>

<template>
  <div class="mx-auto w-full max-w-5xl pb-6">
    <div v-if="status === 'loading'" class="space-y-2 px-4 pt-4">
      <USkeleton class="h-10 w-32" />
      <USkeleton class="h-5 w-2/3" />
      <USkeleton class="h-24 w-full" />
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

    <template v-else>
      <div class="px-4 pt-3">
        <div class="font-mono text-4xl font-semibold leading-none tabular-nums tracking-tight text-primary">
          {{ headline }}
        </div>
        <div v-if="chips.length > 0" class="mt-2.5 flex flex-wrap gap-1.5">
          <UBadge
            v-for="chip in chips"
            :key="chip.label"
            color="neutral"
            variant="outline"
            size="md"
            :icon="chip.icon"
            class="rounded-full font-medium ring-muted"
            :class="toneClass[chip.tone]"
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
          :actions="[{ label: t('common.retry'), color: 'neutral', variant: 'outline', size: 'xs', onClick: load }]"
          class="mt-3"
          :ui="{ title: 'text-sm font-medium', description: 'mt-0.5 text-sm' }"
        />
      </div>

      <div class="mt-5 grid grid-cols-1 items-start gap-x-4 gap-y-5 md:grid-cols-2">
        <PageSection v-if="wifi" :title="t('connection.wifi')">
          <div>
            <DefRow :label="t('connection.ssid')" :value="wifi.ssid || (wifi.hidden ? t('connection.hidden') : '—')" />
            <DefRow :label="t('connection.signal')" mono>
              <template #value>
                <span>{{ wifi.rssi !== undefined ? `${formatCompactNumber(wifi.rssi, locale, 0)} dBm` : '—' }}</span>
                <span class="inline-flex h-3 items-end gap-0.5">
                  <span
                    v-for="index in 4"
                    :key="index"
                    class="w-1 rounded-sm"
                    :class="index <= signalBars(wifi.signalLevel) ? 'bg-primary' : 'bg-accented'"
                    :style="{ height: `${index * 25}%` }"
                  />
                </span>
              </template>
            </DefRow>
            <DefRow :label="t('connection.frequency')" :value="formatFrequency(wifi.frequency ? wifi.frequency * 1e6 : undefined, locale)" mono />
            <DefRow :label="t('connection.linkSpeed')" :value="wifi.linkSpeed !== undefined ? `${formatCompactNumber(wifi.linkSpeed, locale, 0)} Mbps` : '—'" mono />
            <DefRow :label="t('connection.standard')" :value="wifi.standard ? wifiStandardLabel(wifi.standard) : '—'" />
            <DefRow :label="t('connection.security')" :value="wifi.securityType ? securityLabel(wifi.securityType) : '—'" />
            <DefRow :label="t('connection.bssid')" :value="wifi.bssid || '—'" mono />
          </div>
        </PageSection>

        <PageSection v-if="cellular" :title="t('connection.cellular')">
          <div>
            <DefRow :label="t('connection.operator')" :value="cellular.operatorName || '—'" />
            <DefRow :label="t('connection.generation')" :value="cellular.generation?.toUpperCase() ?? '—'" mono />
            <DefRow :label="t('connection.signal')" mono>
              <template #value>
                <span>{{ cellular.signalDbm !== undefined ? `${formatCompactNumber(cellular.signalDbm, locale, 0)} dBm` : '—' }}</span>
                <span class="inline-flex h-3 items-end gap-0.5">
                  <span
                    v-for="index in 4"
                    :key="index"
                    class="w-1 rounded-sm"
                    :class="index <= signalBars(cellular.signalLevel) ? 'bg-primary' : 'bg-accented'"
                    :style="{ height: `${index * 25}%` }"
                  />
                </span>
              </template>
            </DefRow>
            <DefRow :label="t('connection.operatorCode')" :value="cellular.operatorCode || '—'" mono />
            <DefRow :label="t('connection.country')" :value="cellular.countryIso || '—'" mono />
          </div>
        </PageSection>

        <PageSection v-if="link" :title="t('connection.link')">
          <div>
            <DefRow :label="t('connection.ipv4')" :value="ipv4.length > 0 ? ipv4.join(', ') : '—'" mono />
            <DefRow :label="t('connection.ipv6')" :value="ipv6.length > 0 ? ipv6.join(', ') : '—'" mono />
            <DefRow :label="t('connection.interface')" :value="link.interfaceName || '—'" mono />
            <DefRow :label="t('connection.dns')" :value="link.dnsServers?.join(', ') || '—'" mono />
            <DefRow :label="t('connection.mtu')" :value="link.mtu !== undefined ? `${formatCompactNumber(link.mtu, locale, 0)} B` : '—'" mono />
            <DefRow :label="t('connection.proxy')" :value="link.proxy || '—'" mono />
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
              <div class="mb-1 flex items-center gap-2 px-4">
                <UIcon name="i-ph-sim-card" class="size-4 text-muted" />
                <span class="text-sm font-medium text-muted">
                  {{ t('connection.sim', { index: index + 1 }) }}
                </span>
                <span v-if="sim.slotIndex !== undefined" class="text-sm text-dimmed">
                  {{ t('connection.slot', { slot: sim.slotIndex }) }}
                </span>
              </div>
              <div>
                <DefRow :label="t('connection.carrier')" :value="sim.carrierName || '—'" />
                <DefRow :label="t('connection.operatorCode')" :value="sim.operatorCode || '—'" mono />
                <DefRow :label="t('connection.country')" :value="sim.countryIso || '—'" mono />
                <DefRow :label="t('connection.state')" :value="simStateLabel(sim)" />
                <DefRow :label="t('connection.signal')" :value="sim.signalLevel !== undefined ? `${sim.signalLevel} / 4` : '—'" mono />
              </div>
            </div>
          </div>
          <p v-else class="px-4 text-sm text-muted">
            {{ t('connection.noSim') }}
          </p>
        </PageSection>
      </div>
    </template>
  </div>
</template>
