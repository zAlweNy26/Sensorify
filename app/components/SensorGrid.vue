<script setup lang="ts">
import type { SensorGroup, SensorMeta } from '~/utils/sensors'

const { sensors, basePath } = defineProps<{
  sensors: SensorMeta[]
  basePath: '/sensor' | '/missing'
}>()

const { t } = useI18n()

const activeGroup = ref<SensorGroup | 'all'>('all')

function sensorsIn(group: SensorGroup | 'all'): SensorMeta[] {
  return group === 'all'
    ? sensors
    : sensors.filter(sensor => sensor.group === group)
}

const groupOptions = computed(() => (['all', ...sensorGroups] as const)
  .filter(group => sensorsIn(group).length > 0)
  .map(group => ({
    value: group,
    label: group === 'all'
      ? t('home.allGroups')
      : t(`groups.${group}`),
  })))

const activeFilter = computed(() => sensorsIn(activeGroup.value).length > 0
  ? activeGroup.value
  : 'all')

function sensorUnit(sensor: SensorMeta): string {
  return sensor.unitKey
    ? t(`units.${sensor.unitKey}`)
    : sensor.unit
}
</script>

<template>
  <div>
    <UToggleGroup
      :model-value="activeFilter"
      :items="groupOptions"
      variant="outline"
      active-variant="solid"
      size="sm"
      class="mt-3 flex-wrap gap-1.5"
      :ui="{ item: 'min-h-10 rounded-full' }"
      :aria-label="t('home.groupFilter')"
      @update:model-value="value => activeGroup = groupOptions.find(option => option.value === value)?.value ?? 'all'"
    >
      <template #trailing="{ item }">
        <span class="font-mono text-xs tabular-nums opacity-70">{{ sensorsIn(item.value).length }}</span>
      </template>
    </UToggleGroup>

    <div
      class="mt-3 grid grid-cols-2 gap-3 xs:grid-cols-3 sm:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6"
    >
      <NuxtLink
        v-for="sensor in sensorsIn(activeFilter)"
        :key="sensor.key"
        :to="`${basePath}/${sensor.key}`"
        class="flex flex-col justify-between gap-2 overflow-hidden rounded-lg border border-muted bg-elevated p-3 transition-colors hover:border-primary/50 active:bg-accented"
      >
        <span class="flex items-start justify-between gap-2">
          <span class="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <UIcon :name="sensor.icon" class="size-4" />
          </span>
          <span
            v-if="sensorUnit(sensor)"
            class="truncate text-right font-mono text-xs leading-tight tabular-nums text-muted"
          >
            {{ sensorUnit(sensor) }}
          </span>
        </span>
        <span class="min-h-0 min-w-0">
          <span class="line-clamp-2 text-sm font-medium leading-tight text-highlighted">
            {{ t(`sensors.${sensor.key}.title`) }}
          </span>
          <span class="mt-1 line-clamp-2 text-xs leading-snug text-muted">
            {{ t(`sensors.${sensor.key}.description`) }}
          </span>
        </span>
      </NuxtLink>
    </div>
  </div>
</template>
