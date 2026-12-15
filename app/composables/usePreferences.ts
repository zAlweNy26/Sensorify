import type { ChartWindow, SamplingRate, UnitSystem } from '~/utils/settings'
import {
  DEFAULT_CHART_WINDOW,
  DEFAULT_DEMO_MODE,
  DEFAULT_KEEP_AWAKE,
  DEFAULT_LOCK_ORIENTATION,
  DEFAULT_SAMPLING_RATE,
  DEFAULT_UNIT_SYSTEM,
  SETTINGS_KEYS,
} from '~/utils/settings'

export function usePreferences() {
  const unitSystem = useState<UnitSystem>(SETTINGS_KEYS.unitSystem, () => DEFAULT_UNIT_SYSTEM)
  const chartWindow = useState<ChartWindow>(SETTINGS_KEYS.chartWindow, () => DEFAULT_CHART_WINDOW)
  const samplingRate = useState<SamplingRate>(SETTINGS_KEYS.samplingRate, () => DEFAULT_SAMPLING_RATE)
  const keepAwake = useState<boolean>(SETTINGS_KEYS.keepAwake, () => DEFAULT_KEEP_AWAKE)
  const lockOrientation = useState<boolean>(SETTINGS_KEYS.lockOrientation, () => DEFAULT_LOCK_ORIENTATION)
  const demoMode = useState<boolean>(SETTINGS_KEYS.demoMode, () => DEFAULT_DEMO_MODE)

  return {
    unitSystem,
    chartWindow,
    samplingRate,
    keepAwake,
    lockOrientation,
    demoMode,
    setUnitSystem: (value: UnitSystem) => {
      unitSystem.value = value
    },
    setChartWindow: (value: ChartWindow) => {
      chartWindow.value = value
    },
    setSamplingRate: (value: SamplingRate) => {
      samplingRate.value = value
    },
    setKeepAwake: (value: boolean) => {
      keepAwake.value = value
    },
    setLockOrientation: (value: boolean) => {
      lockOrientation.value = value
    },
    setDemoMode: (value: boolean) => {
      demoMode.value = value
    },
  }
}
