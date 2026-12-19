import type { SensorInfos, SensorType } from '@danyalwe/capacitor-sensors'

type DemoReading = (t: number) => number[]

function wave(t: number, frequency: number, amplitude: number, phase = 0): number {
  return Math.sin(t * frequency + phase) * amplitude
}

/** A 0/1 detector that fires for `on` seconds every `period`. */
function pulse(period: number, on: number): DemoReading {
  return t => [
    t % period < on
      ? 1
      : 0,
  ]
}

const rotation: DemoReading = t => [
  0.02 + wave(t, 0.21, 0.02),
  0.31 + wave(t, 0.15, 0.03, 1),
  0.05 + wave(t, 0.11, 0.02, 2),
  0.948 + wave(t, 0.07, 0.01, 3),
]

const DEMO_READINGS: Record<string, DemoReading> = {
  accelerometer: t => [0.12 + wave(t, 0.9, 0.45), -0.04 + wave(t, 0.63, 0.35, 1.7), 9.81 + wave(t, 0.37, 0.09, 0.6)],
  gravity: t => [0.08 + wave(t, 0.2, 0.05), -0.05 + wave(t, 0.17, 0.04, 1), 9.81 + wave(t, 0.11, 0.02)],
  linearAcceleration: t => [
    wave(t, 2.2, 0.3),
    wave(t, 1.7, 0.25, 1),
    wave(t, 2.9, 0.2, 2),
  ],
  gyroscope: t => [
    wave(t, 1.3, 0.8),
    wave(t, 0.9, 0.6, 1.2),
    wave(t, 1.7, 0.4, 2.1),
  ],
  magnetometer: t => [21.4 + wave(t, 0.3, 0.6), -8.2 + wave(t, 0.24, 0.5, 1), 41.7 + wave(t, 0.19, 0.4, 2)],
  rotationVector: rotation,
  gameRotationVector: rotation,
  geomagneticRotationVector: rotation,
  absoluteOrientation: rotation,
  relativeOrientation: rotation,
  pose6Dof: t => [
    0.1 + wave(t, 0.2, 0.05),
    -0.2 + wave(t, 0.17, 0.04, 1),
    0.9 + wave(t, 0.13, 0.03, 2),
    0.01 + wave(t, 0.3, 0.01),
    0.02 + wave(t, 0.27, 0.01, 1),
    0.99 + wave(t, 0.2, 0.02, 2),
  ],
  proximity: t => [
    t % 8 < 4
      ? 0
      : 5,
  ],
  ambientLight: t => [140 + wave(t, 0.4, 40) + wave(t, 3.1, 8, 1)],
  temperature: t => [24.6 + wave(t, 0.05, 0.6)],
  pressure: t => [1013.2 + wave(t, 0.03, 1.2)],
  relativeHumidity: t => [46 + wave(t, 0.02, 4)],
  stepCounter: t => [1240 + Math.floor(t * 1.4)],
  stepDetector: pulse(1.4, 0.12),
  significantMotion: pulse(9, 0.2),
  motionDetector: pulse(5, 1),
  stationaryDetector: pulse(11, 8),
  heartRate: t => [74 + wave(t, 0.4, 5) + wave(t, 1.1, 2, 1)],
  heartBeat: pulse(0.82, 0.1),
}

export function demoAvailableTypes(): SensorType[] {
  return sensorCatalog.map(sensor => sensor.type)
}

export function demoSensorValues(key: string, t: number): number[] {
  const reading = DEMO_READINGS[key] ?? (time => [
    wave(time, 1, 1),
  ])
  return reading(t)
}

export function demoSensorInfos(key: string, vendor: string): SensorInfos {
  const ranges: Record<string, { maxRange: number, resolution: number, power: number }> = {
    accelerometer: { maxRange: 39.2, resolution: 0.0024, power: 0.25 },
    gravity: { maxRange: 19.6, resolution: 0.0024, power: 0.2 },
    linearAcceleration: { maxRange: 39.2, resolution: 0.0024, power: 0.5 },
    gyroscope: { maxRange: 34.9, resolution: 0.001, power: 6.1 },
    magnetometer: { maxRange: 4900, resolution: 0.15, power: 0.1 },
    proximity: { maxRange: 100, resolution: 1, power: 0.75 },
    ambientLight: { maxRange: 65535, resolution: 1, power: 0.1 },
    temperature: { maxRange: 100, resolution: 0.01, power: 0.15 },
    pressure: { maxRange: 1100, resolution: 0.01, power: 0.5 },
    relativeHumidity: { maxRange: 100, resolution: 0.1, power: 0.3 },
    heartRate: { maxRange: 250, resolution: 1, power: 1.5 },
  }

  const range = ranges[key] ?? { maxRange: 100, resolution: 1, power: 0.25 }

  return {
    name: key,
    vendor,
    version: 1,
    type: 0,
    maxRange: range.maxRange,
    resolution: range.resolution,
    power: range.power,
    minDelay: 10000,
    maxDelay: 200000,
  }
}
