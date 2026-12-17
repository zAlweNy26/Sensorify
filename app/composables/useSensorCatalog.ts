import type { SensorType } from '@danyalwe/capacitor-sensors'
import { Sensors } from '@danyalwe/capacitor-sensors'

/** Splits the sensor catalog into what this device has and what it lacks. */
export function useSensorCatalog() {
  const types = ref<SensorType[]>([])

  const device = useDeviceData({
    loadDemo() {
      types.value = demoAvailableTypes()
    },
    async load() {
      types.value = (await Sensors.getAvailableSensors()).sensors
    },
  })

  const available = computed(() => sensorCatalog.filter(sensor => types.value.includes(sensor.type)))
  const missing = computed(() => sensorCatalog.filter(sensor => !types.value.includes(sensor.type)))

  return { available, missing, ...device }
}
