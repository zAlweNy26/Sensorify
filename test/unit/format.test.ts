import { describe, expect, it } from 'vitest'
import {
  cleanValue,
  formatBytes,
  formatFrequency,
  formatNumber,
  niceScale,
  seriesStats,
} from '../../app/utils/format'

describe('format utilities', () => {
  it('formats numbers with fixed decimals and locale separators', () => {
    expect(formatNumber(9.81, 'en-GB', 2)).toBe('9.81')
    expect(formatNumber(9.81, 'it-IT', 2)).toBe('9,81')
    expect(formatNumber(null, 'en-GB', 2)).toBe('—')
  })

  it('formats byte sizes with sensible precision', () => {
    expect(formatBytes(0, 'en-GB')).toBe('0 B')
    expect(formatBytes(1024, 'en-GB')).toBe('1 KB')
    expect(formatBytes(1536, 'en-GB')).toBe('1.5 KB')
    expect(formatBytes(68 * 1024 ** 3, 'en-GB')).toBe('68 GB')
    expect(formatBytes(5.2 * 1024 ** 3, 'en-GB')).toBe('5.2 GB')
    expect(formatBytes(undefined, 'en-GB')).toBe('—')
  })

  it('formats first connection frequencies', () => {
    expect(formatFrequency(5.17e9, 'en-GB')).toBe('5.17 GHz')
    expect(formatFrequency(900 * 1e6, 'en-GB')).toBe('900 MHz')
  })

  it('computes series statistics over valid samples', () => {
    const samples = [
      {
        t: 0,
        values: [1, 10],
      },
      {
        t: 1,
        values: [3, Number.NaN],
      },
      {
        t: 2,
        values: [-1, 20],
      },
    ]

    expect(seriesStats(samples, 0)).toEqual({ min: -1, max: 3, avg: 1 })
    expect(seriesStats(samples, 1)).toEqual({ min: 10, max: 20, avg: 15 })
    expect(seriesStats(samples, 5)).toEqual({ min: null, max: null, avg: null })
  })

  it('produces a scale that brackets the data', () => {
    const scale = niceScale(9.86, 9.94)
    expect(scale.min).toBeLessThanOrEqual(9.86)
    expect(scale.max).toBeGreaterThanOrEqual(9.94)
    expect(scale.step).toBeGreaterThan(0)
    expect(scale.ticks.at(0)).toBe(scale.min)
    expect(scale.ticks.at(-1)).toBe(scale.max)
  })

  it('cleans unknown device strings', () => {
    expect(cleanValue('Google')).toBe('Google')
    expect(cleanValue('Unknown')).toBe('—')
    expect(cleanValue('  ')).toBe('—')
    expect(cleanValue(undefined)).toBe('—')
  })
})
