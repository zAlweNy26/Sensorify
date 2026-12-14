<script setup lang="ts">
import type { RuntimeInfo } from '@danyalwe/capacitor-systeminfo'
import { SystemInfo } from '@danyalwe/capacitor-systeminfo'

const runtime = ref<RuntimeInfo>({ usedHDD: 0, usedRAM: 0, usedSD: 0 })

const infos = await SystemInfo.getInfos()

onMounted(async () => {
  await SystemInfo.addListener('runtimeChange', (data) => {
    runtime.value = data
  })
  await SystemInfo.start()
})

onUnmounted(async () => {
  await SystemInfo.stop()
  await SystemInfo.removeAllListeners()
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
