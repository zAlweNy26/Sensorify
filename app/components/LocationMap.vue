<script setup lang="ts">
import type { Map as MapLibreMap, Marker } from 'maplibre-gl'
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url'
import 'maplibre-gl/dist/maplibre-gl.css'

const { latitude, longitude } = defineProps<{
  latitude: number
  longitude: number
}>()

const { t } = useI18n()
const colorMode = useColorMode()

const LIGHT_STYLE = 'https://tiles.openfreemap.org/styles/positron'
const DARK_STYLE = 'https://tiles.openfreemap.org/styles/dark'

const mapEl = useTemplateRef('mapEl')
const mapReady = ref(false)
const mapError = ref(false)

let map: MapLibreMap | null = null
let marker: Marker | null = null
let unmounted = false

function styleUrl() {
  return colorMode.value === 'dark'
    ? DARK_STYLE
    : LIGHT_STYLE
}

function destroyMap() {
  marker = null
  if (map) {
    try {
      map.remove()
    }
    catch {
      // The map may already be torn down.
    }
    map = null
  }
  mapReady.value = false
}

function failMap() {
  if (mapError.value)
    return
  mapError.value = true
  destroyMap()
}

async function initMap() {
  if (!mapEl.value)
    return

  try {
    const maplibre = await import('maplibre-gl')
    if (!mapEl.value || unmounted)
      return

    // MapLibre looks for its worker next to its own file, where Vite does not put it.
    maplibre.setWorkerUrl(workerUrl)
    map = new maplibre.Map({
      container: mapEl.value,
      style: styleUrl(),
      center: [longitude, latitude],
      zoom: 15,
      attributionControl: false,
      cooperativeGestures: true,
      dragRotate: false,
      pitchWithRotate: false,
      touchPitch: false,
    })

    map.on('error', () => {
      failMap()
    })

    map.once('load', () => {
      mapReady.value = true
    })

    const markerEl = document.createElement('div')
    markerEl.className = 'size-4 rounded-full border-2 border-default bg-primary'
    marker = new maplibre.Marker({ element: markerEl })
      .setLngLat([longitude, latitude])
      .addTo(map)
  }
  catch {
    failMap()
  }
}

watch(
  () => [longitude, latitude] as [number, number],
  (center) => {
    if (!map)
      return
    marker?.setLngLat(center)
    map.easeTo({
      center,
      duration: 400,
    })
  },
)

watch(colorMode, () => {
  if (!map)
    return
  try {
    map.setStyle(styleUrl())
  }
  catch {
    failMap()
  }
})

onMounted(() => {
  void initMap()
})

onBeforeUnmount(() => {
  unmounted = true
  destroyMap()
})
</script>

<template>
  <div
    class="relative h-44 overflow-hidden rounded-lg border border-muted bg-elevated"
    role="region"
    :aria-label="t('gps.mapTitle')"
  >
    <div
      v-show="!mapError"
      ref="mapEl"
      class="size-full"
    />

    <USkeleton
      v-if="!mapReady && !mapError"
      class="absolute inset-0 rounded-lg"
    />

    <div
      v-if="mapError"
      class="flex h-full items-center justify-center px-4 text-center"
    >
      <StatePanel
        icon="i-ph-map-trifold"
        tone="muted"
        :title="t('gps.mapUnavailable')"
      />
    </div>

    <div
      v-if="!mapError && mapReady"
      class="absolute right-1 bottom-1 z-10 rounded bg-elevated/90 px-1.5 py-0.5 text-xs text-muted"
    >
      <a
        href="https://openfreemap.org"
        target="_blank"
        rel="noopener noreferrer"
        class="underline decoration-dotted underline-offset-2 hover:text-primary"
      >OpenFreeMap</a>
      <span> © </span>
      <a
        href="https://openmaptiles.org"
        target="_blank"
        rel="noopener noreferrer"
        class="underline decoration-dotted underline-offset-2 hover:text-primary"
      >OpenMapTiles</a>
      <span> {{ t('gps.mapDataFrom') }} </span>
      <a
        href="https://www.openstreetmap.org/copyright"
        target="_blank"
        rel="noopener noreferrer"
        class="underline decoration-dotted underline-offset-2 hover:text-primary"
      >OpenStreetMap</a>
    </div>
  </div>
</template>
