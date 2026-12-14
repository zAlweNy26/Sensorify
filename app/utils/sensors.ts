import type { SensorType } from '@danyalwe/capacitor-sensors'

export type SensorGroup = 'motion' | 'position' | 'environment' | 'activity' | 'other'

export interface SensorMeta {
  type: SensorType
  key: string
  icon: string
  group: SensorGroup
  unit: string
  unitKey?: string
  decimals: number
  axes: number
}

export const sensorCatalog: SensorMeta[] = [
  {
    type: 'ACCELEROMETER',
    key: 'accelerometer',
    icon: 'i-ph-vector-three',
    group: 'motion',
    unit: 'm/s²',
    decimals: 2,
    axes: 3,
  },
  {
    type: 'GYROSCOPE',
    key: 'gyroscope',
    icon: 'i-ph-arrows-clockwise',
    group: 'motion',
    unit: 'rad/s',
    decimals: 2,
    axes: 3,
  },
  {
    type: 'LINEAR_ACCELERATION',
    key: 'linearAcceleration',
    icon: 'i-ph-line-segment',
    group: 'motion',
    unit: 'm/s²',
    decimals: 2,
    axes: 3,
  },
  {
    type: 'GRAVITY',
    key: 'gravity',
    icon: 'i-ph-globe-hemisphere-west',
    group: 'motion',
    unit: 'm/s²',
    decimals: 2,
    axes: 3,
  },
  {
    type: 'ROTATION_VECTOR',
    key: 'rotationVector',
    icon: 'i-ph-compass',
    group: 'motion',
    unit: '',
    decimals: 3,
    axes: 4,
  },
  {
    type: 'GAME_ROTATION_VECTOR',
    key: 'gameRotationVector',
    icon: 'i-ph-game-controller',
    group: 'motion',
    unit: '',
    decimals: 3,
    axes: 4,
  },
  {
    type: 'GEOMAGNETIC_ROTATION_VECTOR',
    key: 'geomagneticRotationVector',
    icon: 'i-ph-compass',
    group: 'motion',
    unit: '',
    decimals: 3,
    axes: 4,
  },

  {
    type: 'MAGNETOMETER',
    key: 'magnetometer',
    icon: 'i-ph-magnet',
    group: 'position',
    unit: 'µT',
    decimals: 2,
    axes: 3,
  },
  {
    type: 'PROXIMITY',
    key: 'proximity',
    icon: 'i-ph-ruler',
    group: 'position',
    unit: 'cm',
    decimals: 0,
    axes: 1,
  },
  {
    type: 'ABSOLUTE_ORIENTATION',
    key: 'absoluteOrientation',
    icon: 'i-ph-compass',
    group: 'position',
    unit: '',
    decimals: 3,
    axes: 4,
  },
  {
    type: 'RELATIVE_ORIENTATION',
    key: 'relativeOrientation',
    icon: 'i-ph-compass',
    group: 'position',
    unit: '',
    decimals: 3,
    axes: 4,
  },

  {
    type: 'AMBIENT_LIGHT',
    key: 'ambientLight',
    icon: 'i-ph-sun-dim',
    group: 'environment',
    unit: 'lx',
    decimals: 0,
    axes: 1,
  },
  {
    type: 'TEMPERATURE',
    key: 'temperature',
    icon: 'i-ph-thermometer-simple',
    group: 'environment',
    unit: '°C',
    decimals: 1,
    axes: 1,
  },
  {
    type: 'PRESSURE',
    key: 'pressure',
    icon: 'i-ph-gauge',
    group: 'environment',
    unit: 'hPa',
    decimals: 1,
    axes: 1,
  },
  {
    type: 'RELATIVE_HUMIDITY',
    key: 'relativeHumidity',
    icon: 'i-ph-drop',
    group: 'environment',
    unit: '%',
    decimals: 0,
    axes: 1,
  },

  {
    type: 'STEP_COUNTER',
    key: 'stepCounter',
    icon: 'i-ph-footprints',
    group: 'activity',
    unit: '',
    unitKey: 'steps',
    decimals: 0,
    axes: 1,
  },
  {
    type: 'STEP_DETECTOR',
    key: 'stepDetector',
    icon: 'i-ph-footprints',
    group: 'activity',
    unit: '',
    unitKey: 'steps',
    decimals: 0,
    axes: 1,
  },
  {
    type: 'SIGNIFICANT_MOTION',
    key: 'significantMotion',
    icon: 'i-ph-arrows-out-cardinal',
    group: 'activity',
    unit: '',
    decimals: 0,
    axes: 1,
  },
  {
    type: 'MOTION_DETECTOR',
    key: 'motionDetector',
    icon: 'i-ph-person-simple-walk',
    group: 'activity',
    unit: '',
    decimals: 0,
    axes: 1,
  },
  {
    type: 'STATIONARY_DETECTOR',
    key: 'stationaryDetector',
    icon: 'i-ph-pause-circle',
    group: 'activity',
    unit: '',
    decimals: 0,
    axes: 1,
  },

  {
    type: 'HEART_RATE',
    key: 'heartRate',
    icon: 'i-ph-heart',
    group: 'other',
    unit: 'bpm',
    decimals: 0,
    axes: 1,
  },
  {
    type: 'HEART_BEAT',
    key: 'heartBeat',
    icon: 'i-ph-heartbeat',
    group: 'other',
    unit: '',
    decimals: 0,
    axes: 1,
  },
  {
    type: 'POSE_6DOF',
    key: 'pose6Dof',
    icon: 'i-ph-person-arms-spread',
    group: 'other',
    unit: '',
    decimals: 3,
    axes: 6,
  },
]

export const sensorGroups: SensorGroup[] = [
  'motion',
  'position',
  'environment',
  'activity',
  'other',
]

export function sensorByKey(key: string): SensorMeta | undefined {
  return sensorCatalog.find(sensor => sensor.key === key)
}

export function sensorByType(type: SensorType): SensorMeta | undefined {
  return sensorCatalog.find(sensor => sensor.type === type)
}

export function axisLabelsFor(count: number): string[] {
  const named = ['X', 'Y', 'Z', 'W']
  if (count >= 1 && count <= named.length)
    return named.slice(0, count)

  return Array.from({ length: count }, (_, index) => `V${index + 1}`)
}

export function isDiscreteSensor(key: string): boolean {
  return key === 'stepCounter'
    || key === 'stepDetector'
    || key === 'significantMotion'
    || key === 'motionDetector'
    || key === 'stationaryDetector'
    || key === 'heartBeat'
}

export function hasResultant(values: number[]): boolean {
  return values.length === 1 || values.length === 3
}

export function resultant(values: number[]): number | null {
  const finite = values.filter(value => Number.isFinite(value))
  if (finite.length === 0)
    return null

  if (finite.length === 1)
    return finite[0] ?? null

  return Math.sqrt(finite.reduce((sum, value) => sum + value * value, 0))
}
