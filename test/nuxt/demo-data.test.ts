import { describe, expect, it } from 'vitest'
import {
  demoBatteryData,
  demoBatteryInfos,
  demoCameraInfos,
  demoConnectionData,
  demoLocationPosition,
  demoRuntime,
  demoSoundLevel,
  demoSystemInfo,
} from '~/utils/demo'
import { demoAvailableTypes, demoSensorInfos, demoSensorValues } from '~/utils/demo-sensors'

const SENSOR_LENGTHS: Record<string, number> = {
  accelerometer: 3,
  gravity: 3,
  linearAcceleration: 3,
  gyroscope: 3,
  magnetometer: 3,
  rotationVector: 4,
  gameRotationVector: 4,
  geomagneticRotationVector: 4,
  absoluteOrientation: 4,
  relativeOrientation: 4,
  pose6Dof: 6,
  ambientLight: 1,
  temperature: 1,
  pressure: 1,
  relativeHumidity: 1,
  stepCounter: 1,
  heartRate: 1,
  unknownSensor: 1,
}

describe('demo data', () => {
  it('gives every sensor finite values of the right length', () => {
    for (const [key, length] of Object.entries(SENSOR_LENGTHS)) {
      const values = demoSensorValues(key, 2.5)
      expect(values, key).toHaveLength(length)
      expect(values.every(Number.isFinite), key).toBe(true)
    }
  })

  it('switches the on and off sensors with time', () => {
    expect(demoSensorValues('proximity', 1)).toEqual([0])
    expect(demoSensorValues('proximity', 5)).toEqual([5])
    expect(demoSensorValues('stepDetector', 0.05)).toEqual([1])
    expect(demoSensorValues('stepDetector', 0.5)).toEqual([0])
    expect(demoSensorValues('significantMotion', 0.1)).toEqual([1])
    expect(demoSensorValues('significantMotion', 3)).toEqual([0])
    expect(demoSensorValues('motionDetector', 0.5)).toEqual([1])
    expect(demoSensorValues('motionDetector', 3)).toEqual([0])
    expect(demoSensorValues('stationaryDetector', 2)).toEqual([1])
    expect(demoSensorValues('stationaryDetector', 9)).toEqual([0])
    expect(demoSensorValues('heartBeat', 0.05)).toEqual([1])
    expect(demoSensorValues('heartBeat', 0.5)).toEqual([0])
  })

  it('counts steps up over time', () => {
    expect(demoSensorValues('stepCounter', 10)[0]).toBeGreaterThan(demoSensorValues('stepCounter', 0)[0]!)
  })

  it('describes known sensors and falls back for unknown ones', () => {
    expect(demoSensorInfos('gyroscope', 'Demo')).toMatchObject({
      name: 'gyroscope',
      vendor: 'Demo',
      maxRange: 34.9,
      power: 6.1,
    })
    expect(demoSensorInfos('unknownSensor', 'Demo')).toMatchObject({
      maxRange: 100,
      resolution: 1,
      power: 0.25,
    })
  })

  it('lists every catalog sensor as available', () => {
    expect(demoAvailableTypes()).toEqual(sensorCatalog.map(sensor => sensor.type))
  })

  it('fills the device pages', () => {
    expect(demoBatteryInfos().hasBattery).toBe(true)
    expect(demoBatteryData().level).toBe(84)
    expect(demoCameraInfos().cameras.length).toBeGreaterThan(0)
    expect(demoRuntime()).toBeTypeOf('object')
    expect(demoSystemInfo()).toBeTypeOf('object')
    expect(JSON.stringify(demoConnectionData({ carrier: 'Demo Mobile', ssid: 'Demo Wi-Fi' }))).toContain('Demo Wi-Fi')
    expect(demoSoundLevel(1)).toBeTypeOf('object')
    expect(demoLocationPosition().coords).toBeTypeOf('object')
    expect(demoLocationPosition(10).coords).toBeTypeOf('object')
  })
})
