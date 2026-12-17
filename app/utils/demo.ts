import type { Position } from '@capacitor/geolocation'
import type { BatteryData, BatteryInfo } from '@danyalwe/capacitor-battery'
import type { CameraInfoResult } from '@danyalwe/capacitor-camera'
import type { ConnectionData } from '@danyalwe/capacitor-connection'
import type { SensorInfos, SensorType } from '@danyalwe/capacitor-sensors'
import type { SoundLevel } from '@danyalwe/capacitor-sound'
import type { RuntimeInfo, SystemInformation } from '@danyalwe/capacitor-systeminfo'

function wave(t: number, frequency: number, amplitude: number, phase = 0): number {
  return Math.sin(t * frequency + phase) * amplitude
}

const DEMO_KEY = 'sensorify:demo'

export function isDemoMode(): boolean {
  if (!import.meta.dev || typeof window === 'undefined')
    return false

  if (new URLSearchParams(window.location.search).has('demo')) {
    sessionStorage.setItem(DEMO_KEY, '1')
    return true
  }

  return sessionStorage.getItem(DEMO_KEY) === '1'
}

export function demoAvailableTypes(): SensorType[] {
  return sensorCatalog.map(sensor => sensor.type)
}

export function demoSensorValues(key: string, t: number): number[] {
  switch (key) {
    case 'accelerometer':
      return [0.12 + wave(t, 0.9, 0.45), -0.04 + wave(t, 0.63, 0.35, 1.7), 9.81 + wave(t, 0.37, 0.09, 0.6)]
    case 'gravity':
      return [0.08 + wave(t, 0.2, 0.05), -0.05 + wave(t, 0.17, 0.04, 1), 9.81 + wave(t, 0.11, 0.02)]
    case 'linearAcceleration':
      return [
        wave(t, 2.2, 0.3),
        wave(t, 1.7, 0.25, 1),
        wave(t, 2.9, 0.2, 2),
      ]
    case 'gyroscope':
      return [
        wave(t, 1.3, 0.8),
        wave(t, 0.9, 0.6, 1.2),
        wave(t, 1.7, 0.4, 2.1),
      ]
    case 'magnetometer':
      return [21.4 + wave(t, 0.3, 0.6), -8.2 + wave(t, 0.24, 0.5, 1), 41.7 + wave(t, 0.19, 0.4, 2)]
    case 'rotationVector':
    case 'gameRotationVector':
    case 'geomagneticRotationVector':
    case 'absoluteOrientation':
    case 'relativeOrientation':
      return [
        0.02 + wave(t, 0.21, 0.02),
        0.31 + wave(t, 0.15, 0.03, 1),
        0.05 + wave(t, 0.11, 0.02, 2),
        0.948 + wave(t, 0.07, 0.01, 3),
      ]
    case 'pose6Dof':
      return [
        0.1 + wave(t, 0.2, 0.05),
        -0.2 + wave(t, 0.17, 0.04, 1),
        0.9 + wave(t, 0.13, 0.03, 2),
        0.01 + wave(t, 0.3, 0.01),
        0.02 + wave(t, 0.27, 0.01, 1),
        0.99 + wave(t, 0.2, 0.02, 2),
      ]
    case 'proximity':
      return [
        t % 8 < 4
          ? 0
          : 5,
      ]
    case 'ambientLight':
      return [140 + wave(t, 0.4, 40) + wave(t, 3.1, 8, 1)]
    case 'temperature':
      return [24.6 + wave(t, 0.05, 0.6)]
    case 'pressure':
      return [1013.2 + wave(t, 0.03, 1.2)]
    case 'relativeHumidity':
      return [46 + wave(t, 0.02, 4)]
    case 'stepCounter':
      return [1240 + Math.floor(t * 1.4)]
    case 'stepDetector':
      return [
        t % 1.4 < 0.12
          ? 1
          : 0,
      ]
    case 'significantMotion':
      return [
        t % 9 < 0.2
          ? 1
          : 0,
      ]
    case 'motionDetector':
      return [
        t % 5 < 1
          ? 1
          : 0,
      ]
    case 'stationaryDetector':
      return [
        t % 11 < 8
          ? 1
          : 0,
      ]
    case 'heartRate':
      return [74 + wave(t, 0.4, 5) + wave(t, 1.1, 2, 1)]
    case 'heartBeat':
      return [
        t % 0.82 < 0.1
          ? 1
          : 0,
      ]
    default:
      return [
        wave(t, 1, 1),
      ]
  }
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

export function demoBatteryInfos(): BatteryInfo {
  return {
    totalCapacity: 4500,
    technology: 'Li-ion',
    hasBattery: true,
  }
}

export function demoBatteryData(): BatteryData {
  return {
    level: 84,
    isCharging: true,
    chargingTime: 42,
    dischargingTime: 0,
    currentCapacity: 3780,
    temperature: 32.4,
    voltage: 4.21,
    amperage: -0.48,
    wattage: 2.02,
    health: 'GOOD',
    status: 'CHARGING',
    chargeMode: 'USB',
  }
}

export function demoCameraInfos(): CameraInfoResult {
  return {
    cameras: [
      {
        id: 'back-0',
        facing: 'back',
        maxPhotoResolution: { width: 8160, height: 6144 },
        maxVideoResolution: { width: 3840, height: 2160 },
        photoResolutions: [
          { width: 8160, height: 6144 },
          { width: 4096, height: 3072 },
          { width: 3840, height: 2160 },
          { width: 1920, height: 1080 },
        ],
        videoResolutions: [
          { width: 3840, height: 2160, maxFrameRate: 60 },
          { width: 1920, height: 1080, maxFrameRate: 120 },
          { width: 1280, height: 720, maxFrameRate: 240 },
        ],
        flashAvailable: true,
        torchAvailable: true,
        minZoom: 1,
        maxZoom: 8,
        opticalStabilization: true,
        videoStabilization: true,
        videoHdr: true,
        physicalCameraIds: ['back-wide', 'back-ultra', 'back-tele'],
        sensor: {
          physicalSizeMm: { width: 9.8, height: 7.3 },
          pixelArraySize: { width: 8160, height: 6144 },
          activeArraySize: { width: 8160, height: 6144 },
          orientationDegrees: 90,
          focalLengthsMm: [6.8, 2.2, 12.4],
          apertures: [1.8, 2.2, 2.8],
          minFocusDistanceDiopters: 2.5,
          hardwareLevel: 'full',
          capabilities: {
            manualSensor: true,
            raw: true,
            depth: true,
            highResolution: true,
          },
        },
      },
      {
        id: 'front-0',
        facing: 'front',
        maxPhotoResolution: { width: 4032, height: 3024 },
        maxVideoResolution: { width: 1920, height: 1080 },
        photoResolutions: [
          { width: 4032, height: 3024 },
          { width: 3264, height: 2448 },
          { width: 1920, height: 1080 },
        ],
        videoResolutions: [
          { width: 1920, height: 1080, maxFrameRate: 60 },
          { width: 1280, height: 720, maxFrameRate: 120 },
        ],
        flashAvailable: false,
        torchAvailable: false,
        minZoom: 1,
        maxZoom: 2,
        opticalStabilization: false,
        videoStabilization: true,
        videoHdr: false,
        sensor: {
          physicalSizeMm: { width: 5.6, height: 4.2 },
          pixelArraySize: { width: 4032, height: 3024 },
          activeArraySize: { width: 4032, height: 3024 },
          orientationDegrees: 270,
          focalLengthsMm: [3.2],
          apertures: [2.2],
          hardwareLevel: 'full',
          capabilities: {
            highResolution: true,
          },
        },
      },
    ],
  }
}

export function demoRuntime(): RuntimeInfo {
  return {
    usedRAM: 5.2 * 1024 ** 3,
    usedHDD: 68 * 1024 ** 3,
    usedSD: 12 * 1024 ** 3,
  }
}

export function demoSystemInfo(): SystemInformation {
  return {
    osName: 'Android',
    osVersion: '15',
    brandName: 'Google',
    sdkVersion: 35,
    sdkName: 'Android SDK',
    securityPatch: '2026-11-05',
    uiVersion: '15',
    deviceID: 'sensorify-demo',
    boardName: 'shiba',
    bootloaderVersion: 'v1.2',
    supportedABIs: ['arm64-v8a', 'armeabi-v7a'],
    locales: ['it-IT', 'en-US'],
    timezone: 'Europe/Rome',
    modelID: 'Pixel 8',
    modelCodeName: 'shiba',
    cpuModel: 'Tensor G3',
    cpuCores: {
      maxFreq: [
        { freq: 2800000, cores: 4 },
        { freq: 2200000, cores: 4 },
      ],
      minFreq: [],
    },
    totalSD: 128 * 1024 ** 3,
    totalHDD: 128 * 1024 ** 3,
    totalRAM: 8 * 1024 ** 3,
    totalCores: 8,
    manufacturer: 'Google',
    features: [
      'bluetooth',
      'bluetoothLowEnergy',
      'nfc',
      'camera',
      'gps',
      'touchscreen',
      'wifi',
      'fingerprint',
      'speaker',
      'microphone',
    ],
  }
}

export function demoConnectionData(labels: { carrier: string, ssid: string }): ConnectionData {
  return {
    sims: [
      {
        state: 'READY',
        slotIndex: 0,
        carrierName: labels.carrier,
        operatorCode: '222-01',
        countryIso: 'IT',
        roaming: false,
        signalLevel: 3,
      },
    ],
    network: {
      online: true,
      type: 'wifi',
      downlink: 120,
      upstream: 20,
      saveData: false,
      validated: true,
      metered: false,
      roaming: false,
      airplaneMode: false,
      captivePortal: false,
      wifi: {
        ssid: labels.ssid,
        bssid: '8c:2d:71:3a:9b:12',
        rssi: -52,
        signalLevel: 3,
        frequency: 5170,
        linkSpeed: 866,
        standard: 'wifi6',
        securityType: 'sae',
        hidden: false,
      },
      cellular: {
        signalLevel: 2,
        signalDbm: -97,
        generation: '5g',
        operatorName: labels.carrier,
        operatorCode: '222-01',
        countryIso: 'IT',
      },
      link: {
        ipAddresses: ['192.168.1.42', 'fe80::8c2d:71ff:fe3a:9b12'],
        interfaceName: 'wlan0',
        dnsServers: ['192.168.1.1', '9.9.9.9'],
        domains: [],
        mtu: 1500,
        proxy: '',
      },
      traffic: {
        rxBytes: 13.3 * 1024 ** 3,
        txBytes: 3.3 * 1024 ** 3,
        mobileRxBytes: 1.2 * 1024 ** 3,
        mobileTxBytes: 0.2 * 1024 ** 3,
      },
    },
  }
}

export function demoSoundLevel(t: number): SoundLevel {
  const amplitude = Math.max(1, Math.round(1200 + wave(t, 0.9, 650) + wave(t, 2.7, 220, 1)))
  return {
    amplitude,
    decibels: 20 * Math.log10(amplitude / 2700),
    timestamp: Date.now(),
  }
}

export function demoLocationPosition(t = 0): Position {
  return {
    timestamp: Date.now(),
    coords: {
      latitude: 41.9028 + wave(t, 0.12, 0.00045) + wave(t, 0.31, 0.00018, 1.2),
      longitude: 12.4964 + wave(t, 0.09, 0.00055, 0.6) + wave(t, 0.27, 0.00016, 2.1),
      accuracy: 7.5 + wave(t, 0.4, 1.2),
      altitude: 52 + wave(t, 0.15, 1.5),
      altitudeAccuracy: 4,
      speed: Math.max(0, 1.4 + wave(t, 0.5, 0.25)),
      heading: null,
      magneticHeading: null,
      trueHeading: null,
      headingAccuracy: null,
      course: null,
    },
  }
}
