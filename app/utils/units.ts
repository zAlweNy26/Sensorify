import type { UnitSystem } from './settings'

interface ImperialUnit {
  unit: string
  convert: (value: number) => number
}

const IMPERIAL_UNITS: Record<string, ImperialUnit> = {
  'm/s²': {
    unit: 'ft/s²',
    convert: value => value * 3.280839895,
  },
  '°C': {
    unit: '°F',
    convert: value => value * 9 / 5 + 32,
  },
  'hPa': {
    unit: 'inHg',
    convert: value => value * 0.0295299830714,
  },
  'cm': {
    unit: 'in',
    convert: value => value / 2.54,
  },
}

export const CONVERTIBLE_UNITS = Object.keys(IMPERIAL_UNITS)

export function hasUnitConversion(unit: string): boolean {
  return unit in IMPERIAL_UNITS
}

export function getDisplayUnit(unit: string, system: UnitSystem): string {
  if (system !== 'imperial')
    return unit
  return IMPERIAL_UNITS[unit]?.unit ?? unit
}

export function convertUnitValue(value: number, unit: string, system: UnitSystem): number {
  if (system !== 'imperial')
    return value
  const conversion = IMPERIAL_UNITS[unit]
  return conversion
    ? conversion.convert(value)
    : value
}
