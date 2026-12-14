<script setup lang="ts">
import type { ConnectionData } from '@danyalwe/capacitor-connection'
import { Connection } from '@danyalwe/capacitor-connection'

const infos = await Connection.getInfos()
const connection = ref<ConnectionData>({ sims: [] })

onMounted(async () => {
  await Connection.requestPermissions()
  await Connection.addListener('connectionChange', (data) => {
    connection.value = data
  })
  await Connection.start()
})

onUnmounted(async () => {
  await Connection.stop()
  await Connection.removeAllListeners()
})
</script>

<template>
  <UPage :ui="{ center: 'space-y-4' }">
    <p>
      {{ infos }}
    </p>
    <p>
      {{ connection }}
    </p>
  </UPage>
</template>
