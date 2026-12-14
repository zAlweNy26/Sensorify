<script setup lang="ts">
import type { SensorResult, SensorType } from '@danyalwe/capacitor-sensors'
import { Sensors } from '@danyalwe/capacitor-sensors'
import { snakeCase, titleCase } from 'scule'

definePageMeta({
  middleware: async (to) => {
    if (!to.params.id) {
      throw createError({
        statusCode: 404,
        statusMessage: 'Sensor id missing',
        fatal: true,
      })
    }

    const type = snakeCase(to.params.id || '').toUpperCase() as SensorType

    const sensor = await Sensors.init({ type })

    if (!sensor) {
      throw createError({
        statusCode: 404,
        statusMessage: `Sensor ${type} not found`,
        fatal: true,
      })
    }
  },
})

const route = useRoute()
const type = snakeCase(route.params.id || '').toUpperCase() as SensorType
const result = ref<SensorResult>({ values: [] })

const sensor = await Sensors.init({ type })

if (!sensor) {
  throw createError({
    statusCode: 404,
    statusMessage: `Sensor ${type} not found`,
    fatal: true,
  })
}

onMounted(async () => {
  await Sensors.requestPermissions()
  await Sensors.addListener(type, (data) => {
    result.value = data
  })
  await Sensors.start({ type })
})

onUnmounted(async () => {
  await Sensors.stop({ type })
  await Sensors.removeAllListeners()
})
</script>

<template>
  <UPage :ui="{ center: 'space-y-4' }">
    {{ sensor }}
    <UCard
      v-if="sensor.infos"
      variant="subtle"
      :ui="{
        root: 'divide-primary divide-y-2 ring-primary ring-2',
        header: 'text-lg text-center font-bold font-heading',
        body: 'grid grid-cols-[max-content_1fr] gap-2 text-sm',
      }"
    >
      <template #header>
        {{ $t("sections.sensor.specs.title") }}
      </template>
      <p class="font-semibold">
        {{ $t("sections.sensor.specs.name") }}:
      </p>
      <p class="ml-auto text-end">
        {{ titleCase(sensor.infos.name) }}
      </p>
      <p class="font-semibold">
        {{ $t("sections.sensor.specs.vendor") }}:
      </p>
      <p class="ml-auto text-end">
        {{ sensor.infos.vendor }}
      </p>
      <p class="font-semibold">
        {{ $t("sections.sensor.specs.version") }}:
      </p>
      <p class="ml-auto text-end">
        {{ sensor.infos.version }}
      </p>
      <p class="font-semibold">
        {{ $t("sections.sensor.specs.power") }}:
      </p>
      <p class="ml-auto text-end">
        {{ $n(sensor.infos.power, "decimal") }} mA
      </p>
    </UCard>
    <UCard variant="subtle">
      {{ result }}
    </UCard>
  </UPage>
</template>
