<script setup lang="ts">
import type { BatteryData } from '@danyalwe/capacitor-battery'
import { Battery } from '@danyalwe/capacitor-battery'

const infos = await Battery.getInfos()
const runtime = ref<BatteryData>()

onMounted(async () => {
  await Battery.addListener('batteryChange', (data) => {
    runtime.value = data
  })
  await Battery.start()
})

onUnmounted(async () => {
  await Battery.stop()
  await Battery.removeAllListeners()
})
</script>

<template>
  <UPage :ui="{ center: 'space-y-4' }">
    <p>
      {{ infos }}
    </p>
    <p>
      {{ runtime }}
    </p>
  </UPage>
</template>
