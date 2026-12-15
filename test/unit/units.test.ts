import { describe, expect, it } from 'vitest'
import {
  CHART_WINDOW_OPTIONS,
  DEFAULT_CHART_WINDOW,
  DEFAULT_SAMPLING_RATE,
  DEFAULT_UNIT_SYSTEM,
  parseChartWindow,
  parseSamplingRate,
  parseUnitSystem,
  SAMPLING_RATE_INTERVALS,
} from '../../app/utils/settings'
import { convertUnitValue, getDisplayUnit, hasUnitConversion } from '../../app/utils/units'

describe('unit conversion', () => {
  it('keeps metric and unsupported units unchanged', () => {
    expect(convertUnitValue(9.81, 'm/s²', 'metric')).toBe(9.81)
    expect(getDisplayUnit('m/s²', 'metric')).toBe('m/s²')
    expect(getDisplayUnit('rad/s', 'imperial')).toBe('rad/s')
    expect(convertUnitValue(2, 'rad/s', 'imperial')).toBe(2)
    expect(hasUnitConversion('rad/s')).toBe(false)
    expect(hasUnitConversion('m/s²')).toBe(true)
  })

  it('converts core sensor and battery units to imperial', () => {
    expect(convertUnitValue(1, 'm/s²', 'imperial')).toBeCloseTo(3.280839895)
    expect(getDisplayUnit('m/s²', 'imperial')).toBe('ft/s²')
    expect(convertUnitValue(0, '°C', 'imperial')).toBe(32)
    expect(convertUnitValue(100, '°C', 'imperial')).toBe(212)
    expect(getDisplayUnit('°C', 'imperial')).toBe('°F')
    expect(convertUnitValue(1000, 'hPa', 'imperial')).toBeCloseTo(29.5299830714)
    expect(getDisplayUnit('hPa', 'imperial')).toBe('inHg')
    expect(convertUnitValue(2.54, 'cm', 'imperial')).toBeCloseTo(1)
    expect(getDisplayUnit('cm', 'imperial')).toBe('in')
  })
})

describe('settings options', () => {
  it('parses and validates preference values', () => {
    expect(parseUnitSystem('metric')).toBe('metric')
    expect(parseUnitSystem('imperial')).toBe('imperial')
    expect(parseUnitSystem('gallons')).toBeUndefined()
    expect(parseChartWindow('30000')).toBe(30_000)
    expect(parseChartWindow('120000')).toBe(120_000)
    expect(parseChartWindow('300000')).toBe(300_000)
    expect(parseChartWindow('999')).toBeUndefined()
    expect(parseSamplingRate('fast')).toBe('fast')
    expect(parseSamplingRate('balanced')).toBe('balanced')
    expect(parseSamplingRate('saver')).toBe('saver')
    expect(parseSamplingRate('turbo')).toBeUndefined()
  })

  it('exposes defaults, chart window options, and sampling intervals', () => {
    expect(DEFAULT_UNIT_SYSTEM).toBe('metric')
    expect(DEFAULT_CHART_WINDOW).toBe(120_000)
    expect(DEFAULT_SAMPLING_RATE).toBe('balanced')
    expect(CHART_WINDOW_OPTIONS).toEqual([30_000, 120_000, 300_000])
    expect(SAMPLING_RATE_INTERVALS).toEqual({
      fast: 50,
      balanced: 100,
      saver: 1000,
    })
  })
})
