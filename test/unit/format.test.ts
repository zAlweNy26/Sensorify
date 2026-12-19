import { describe, expect, it } from 'vitest'
import {
  allSeriesStats,
  cleanValue,
  formatBytes,
  formatFixed,
  formatFrequency,
  formatPatchDate,
  seriesStats,
} from '../../app/utils/format'

describe('format utilities', () => {
  it('formats Android security patch dates in the UI locale', () => {
    expect(formatPatchDate('2026-11-01', 'it-IT')).toBe('1 novembre 2026')
    expect(formatPatchDate('2026-11-01', 'de-DE')).toBe('1. November 2026')
    expect(formatPatchDate('2026-11-01', 'en-GB')).toBe('1 November 2026')
    expect(formatPatchDate('2026-11-05', 'en')).toBe('5 November 2026')
  })

  it('returns unrecognised patch values unchanged and keeps missing values missing', () => {
    expect(formatPatchDate('2026-11', 'en-GB')).toBe('2026-11')
    expect(formatPatchDate('not a date', 'en-GB')).toBe('not a date')
    expect(formatPatchDate(null, 'en-GB')).toBeNull()
    expect(formatPatchDate(undefined, 'en-GB')).toBeUndefined()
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
    expect(allSeriesStats(samples, 3)).toEqual([
      { min: -1, max: 3, avg: 1 },
      { min: 10, max: 20, avg: 15 },
      { min: null, max: null, avg: null },
    ])
  })

  it('formats fixed decimals and falls back for missing values', () => {
    expect(formatFixed(1234.5, 'en-GB', 2)).toBe('1,234.50')
    expect(formatFixed(0, 'it-IT', 1)).toBe('0,0')
    expect(formatFixed(null, 'en-GB', 2)).toBe('—')
    expect(formatFixed(Number.NaN, 'en-GB', 2)).toBe('—')
  })

  it('cleans unknown device strings', () => {
    expect(cleanValue('Google')).toBe('Google')
    expect(cleanValue('Unknown')).toBe('—')
    expect(cleanValue('  ')).toBe('—')
    expect(cleanValue(undefined)).toBe('—')
    expect(cleanValue(0)).toBe('0')
  })
})
