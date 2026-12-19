import { describe, expect, it, vi } from 'vitest'
import {
  classifyLocationError,
  formatCoordinate,
  formatCoordinates,
  formatDistance,
  formatDms,
  formatFixAge,
  formatFixTime,
  formatSpeed,
} from '../../app/utils/location'

describe('coordinate formatting', () => {
  it('formats decimal coordinates with fixed precision and no grouping', () => {
    expect(formatCoordinate(41.9028, 'en-GB', 5)).toBe('41.90280')
    expect(formatCoordinate(-12.4964, 'en-GB', 5)).toBe('-12.49640')
    expect(formatCoordinate(null, 'en-GB')).toBe('—')
    expect(formatCoordinate(Number.NaN, 'en-GB')).toBe('—')
    expect(formatCoordinates(41.9028, 12.4964, 'en-GB', 5)).toBe('41.90280, 12.49640')
    expect(formatCoordinates(41.9028, null, 'en-GB')).toBe('—')
  })

  it('converts coordinates to DMS with hemisphere and rounding carry', () => {
    expect(formatDms(41.9028, 'en-GB', 'latitude')).toBe('41°54′10.1″ N')
    expect(formatDms(12.4964, 'en-GB', 'longitude')).toBe('12°29′47.0″ E')
    expect(formatDms(-33.8688, 'en-GB', 'latitude')).toBe('33°52′7.7″ S')
    expect(formatDms(-70.6693, 'en-GB', 'longitude')).toBe('70°40′9.5″ W')
    expect(formatDms(12.99999, 'en-GB', 'latitude')).toBe('13°0′0.0″ N')
    expect(formatDms(0, 'en-GB', 'latitude')).toBe('0°0′0.0″ N')
    expect(formatDms(91, 'en-GB', 'latitude')).toBe('—')
    expect(formatDms(181, 'en-GB', 'longitude')).toBe('—')
    expect(formatDms(undefined, 'en-GB', 'latitude')).toBe('—')
  })
})

describe('distance and speed formatting', () => {
  it('formats distances in meters or feet', () => {
    expect(formatDistance(8.04, 'en-GB', 'metric')).toBe('8.0 m')
    expect(formatDistance(8, 'en-GB', 'imperial')).toBe('26.2 ft')
    expect(formatDistance(null, 'en-GB', 'metric')).toBe('—')
    expect(formatDistance(-1, 'en-GB', 'metric')).toBe('—')
  })

  it('formats speed in km/h or mph', () => {
    expect(formatSpeed(10, 'en-GB', 'metric')).toBe('36.0 km/h')
    expect(formatSpeed(10, 'en-GB', 'imperial')).toBe('22.4 mph')
    expect(formatSpeed(null, 'en-GB', 'metric')).toBe('—')
    expect(formatSpeed(-1, 'en-GB', 'metric')).toBe('—')
  })
})

describe('fix age and time formatting', () => {
  it('formats relative fix age', () => {
    expect(formatFixAge(10_000, 10_000, 'en-GB')).toBe('now')
    expect(formatFixAge(10_000, 15_000, 'en-GB')).toBe('5 seconds ago')
    expect(formatFixAge(10_000, 130_000, 'en-GB')).toBe('2 minutes ago')
    expect(formatFixAge(null, 130_000, 'en-GB')).toBe('—')
  })

  it('formats fix timestamps', () => {
    expect(formatFixTime(undefined, 'en-GB')).toBe('—')
    expect(formatFixTime(1_700_000_000_000, 'en-GB')).toMatch(/\d{2}:\d{2}:\d{2}/)
  })

  it('builds each formatter once per locale', () => {
    const relative = vi.spyOn(Intl, 'RelativeTimeFormat')
    const time = vi.spyOn(Intl, 'DateTimeFormat')

    for (const now of [11_000, 12_000, 13_000]) {
      formatFixAge(10_000, now, 'pt-BR')
      formatFixTime(now, 'pt-BR')
    }

    expect(relative).toHaveBeenCalledTimes(1)
    expect(time).toHaveBeenCalledTimes(1)
    expect(formatFixAge(10_000, 13_000, 'pt-BR')).toBe('há 3 segundos')
    vi.restoreAllMocks()
  })
})

describe('location error classification', () => {
  it('distinguishes browser geolocation error codes', () => {
    expect(classifyLocationError({ code: 1 })).toBe('denied')
    expect(classifyLocationError({ code: 2 })).toBe('unavailable')
    expect(classifyLocationError({ code: 3 })).toBe('timeout')
  })

  it('maps native plugin error codes without colliding with browser codes', () => {
    expect(classifyLocationError({ code: 'OS-PLUG-GLOC-0003' })).toBe('denied')
    expect(classifyLocationError({ code: 'OS-PLUG-GLOC-0008' })).toBe('denied')
    expect(classifyLocationError({ code: 'OS-PLUG-GLOC-0009' })).toBe('denied')
    expect(classifyLocationError({ code: 'OS-PLUG-GLOC-0007' })).toBe('services-disabled')
    expect(classifyLocationError({ code: 'OS-PLUG-GLOC-0016' })).toBe('services-disabled')
    expect(classifyLocationError({ code: 'OS-PLUG-GLOC-0010' })).toBe('timeout')
    expect(classifyLocationError({ code: 'OS-PLUG-GLOC-0014' })).toBe('unavailable')
    expect(classifyLocationError({ code: 'OS-PLUG-GLOC-0018' })).toBe('unavailable')
    expect(classifyLocationError({ message: 'Error OS-PLUG-GLOC-0007: location off' })).toBe('services-disabled')
  })

  it('falls back to message matching and unknown', () => {
    expect(classifyLocationError(new Error('Permission denied'))).toBe('denied')
    expect(classifyLocationError(new Error('Location services disabled'))).toBe('services-disabled')
    expect(classifyLocationError(new Error('Timed out'))).toBe('timeout')
    expect(classifyLocationError(new Error('Not supported'))).toBe('unavailable')
    expect(classifyLocationError(new Error('Permissions API not available in this browser'))).toBe('unavailable')
    expect(classifyLocationError(new Error('Something odd'))).toBe('unknown')
    expect(classifyLocationError(null)).toBe('unknown')
  })
})
