<script lang="ts" setup>
import { Sensors } from '@danyalwe/capacitor-sensors'
import { camelCase } from 'scule'

const { sensors } = await Sensors.getAvailableSensors()

const sensorsNames = sensors.map(s =>
  camelCase(s.toLowerCase()),
) as (keyof typeof sensorsIcons)[]
</script>

<template>
  <UPageGrid class="grid-cols-2 gap-4 md:grid-cols-4 lg:grid-cols-6 lg:gap-8">
    <UPageCard
      :title="$t('system.title')"
      :description="$t('system.description')"
      icon="i-ph-device-mobile-camera"
      spotlight
      highlight
      to="/system"
      :ui="{
        wrapper: 'items-center',
        leadingIcon: 'size-8',
        title: 'text-center',
      }"
    />
    <UPageCard
      :title="$t('connection.title')"
      :description="$t('connection.description')"
      icon="i-ph-wifi-high"
      spotlight
      highlight
      to="/connection"
      :ui="{
        wrapper: 'items-center',
        leadingIcon: 'size-8',
        title: 'text-center',
      }"
    />
    <UPageCard
      :title="$t('battery.title')"
      :description="$t('battery.description')"
      icon="i-ph-battery-charging-vertical"
      spotlight
      highlight
      to="/battery"
      :ui="{
        wrapper: 'items-center',
        leadingIcon: 'size-8',
        title: 'text-center',
      }"
    />
    <UPageCard
      v-for="sensor in sensorsNames"
      :key="sensor"
      :title="$t(`sensors.${sensor}.title`)"
      :description="$t(`sensors.${sensor}.description`)"
      :icon="sensorsIcons[sensor] || 'i-ph-device-mobile-camera'"
      spotlight
      highlight
      :to="`/sensor/${sensor}`"
      :ui="{
        wrapper: 'items-center',
        leadingIcon: 'size-8',
        title: 'text-center',
      }"
    />
  </UPageGrid>
</template>
