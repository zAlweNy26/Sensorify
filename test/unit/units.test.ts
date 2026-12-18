import { describe, expect, it } from 'vitest'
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
