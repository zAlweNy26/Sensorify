import type { UnitSystem } from '~/utils/settings'

export type CoordinateAxis = 'latitude' | 'longitude'

export type LocationErrorKind
  = | 'denied'
    | 'services-disabled'
    | 'timeout'
    | 'unavailable'
    | 'unknown'

const METERS_TO_FEET = 3.280839895
const MS_TO_KMH = 3.6
const MS_TO_MPH = 2.2369362920544

const numberFormatCache = new Map<string, Intl.NumberFormat>()
const relativeTimeFormatCache = new Map<string, Intl.RelativeTimeFormat>()
const dateTimeFormatCache = new Map<string, Intl.DateTimeFormat>()

function numberFormat(locale: string, options: Intl.NumberFormatOptions): Intl.NumberFormat {
  const key = `${locale}:${JSON.stringify(options)}`
  let formatter = numberFormatCache.get(key)
  if (!formatter) {
    formatter = new Intl.NumberFormat(locale, options)
    numberFormatCache.set(key, formatter)
  }
  return formatter
}

function relativeTimeFormat(locale: string): Intl.RelativeTimeFormat {
  let formatter = relativeTimeFormatCache.get(locale)
  if (!formatter) {
    formatter = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' })
    relativeTimeFormatCache.set(locale, formatter)
  }
  return formatter
}

function timeFormat(locale: string): Intl.DateTimeFormat {
  let formatter = dateTimeFormatCache.get(locale)
  if (!formatter) {
    formatter = new Intl.DateTimeFormat(locale, {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    })
    dateTimeFormatCache.set(locale, formatter)
  }
  return formatter
}

function isFiniteNumber(value: number | null | undefined): value is number {
  return typeof value === 'number' && Number.isFinite(value)
}

export function formatCoordinate(
  value: number | null | undefined,
  locale: string,
  fractionDigits = 6,
): string {
  if (!isFiniteNumber(value))
    return '—'

  return numberFormat(locale, {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
    useGrouping: false,
  }).format(value)
}

export function formatCoordinates(
  latitude: number | null | undefined,
  longitude: number | null | undefined,
  locale: string,
  fractionDigits = 6,
): string {
  if (!isFiniteNumber(latitude) || !isFiniteNumber(longitude))
    return '—'

  return `${formatCoordinate(latitude, locale, fractionDigits)}, ${formatCoordinate(longitude, locale, fractionDigits)}`
}

export function formatDms(
  value: number | null | undefined,
  locale: string,
  axis: CoordinateAxis,
): string {
  if (!isFiniteNumber(value))
    return '—'

  const limit = axis === 'latitude'
    ? 90
    : 180
  if (Math.abs(value) > limit)
    return '—'

  const hemisphere = axis === 'latitude'
    ? value >= 0
      ? 'N'
      : 'S'
    : value >= 0
      ? 'E'
      : 'W'

  const totalTenths = Math.round(Math.abs(value) * 36000)
  const degrees = Math.floor(totalTenths / 36000)
  const remainderTenths = totalTenths - degrees * 36000
  const minutes = Math.floor(remainderTenths / 600)
  const secondsTenths = remainderTenths - minutes * 600

  const integer = numberFormat(locale, {
    maximumFractionDigits: 0,
    useGrouping: false,
  })
  const seconds = numberFormat(locale, {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
    useGrouping: false,
  })

  return `${integer.format(degrees)}°${integer.format(minutes)}′${seconds.format(secondsTenths / 10)}″ ${hemisphere}`
}

export function formatDistance(
  meters: number | null | undefined,
  locale: string,
  system: UnitSystem,
  fractionDigits = 1,
): string {
  if (!isFiniteNumber(meters) || meters < 0)
    return '—'

  const converted = system === 'imperial'
    ? meters * METERS_TO_FEET
    : meters
  const unit = system === 'imperial'
    ? 'ft'
    : 'm'
  const value = numberFormat(locale, {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(converted)

  return `${value} ${unit}`
}

export function formatSpeed(
  metersPerSecond: number | null | undefined,
  locale: string,
  system: UnitSystem,
  fractionDigits = 1,
): string {
  if (!isFiniteNumber(metersPerSecond) || metersPerSecond < 0)
    return '—'

  const converted = system === 'imperial'
    ? metersPerSecond * MS_TO_MPH
    : metersPerSecond * MS_TO_KMH
  const unit = system === 'imperial'
    ? 'mph'
    : 'km/h'
  const value = numberFormat(locale, {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(converted)

  return `${value} ${unit}`
}

export function formatFixAge(
  timestamp: number | null | undefined,
  now: number,
  locale: string,
): string {
  if (!isFiniteNumber(timestamp) || !isFiniteNumber(now))
    return '—'

  const seconds = Math.max(0, Math.round((now - timestamp) / 1000))
  const relative = relativeTimeFormat(locale)

  if (seconds < 60)
    return relative.format(-seconds, 'second')

  const minutes = Math.round(seconds / 60)
  if (minutes < 60)
    return relative.format(-minutes, 'minute')

  return relative.format(-Math.round(minutes / 60), 'hour')
}

export function formatFixTime(
  timestamp: number | null | undefined,
  locale: string,
): string {
  if (!isFiniteNumber(timestamp))
    return '—'

  return timeFormat(locale).format(new Date(timestamp))
}

interface LocationErrorCode {
  source: 'native' | 'browser'
  code: number
}

function readLocationErrorCode(error: unknown): LocationErrorCode | null {
  if (!error || typeof error !== 'object')
    return null

  const record = error as { code?: unknown, message?: unknown }
  const candidates = [record.code, record.message]

  for (const candidate of candidates) {
    if (typeof candidate !== 'string')
      continue

    const native = candidate.match(/OS-PLUG-GLOC-(\d+)/i)
    if (native) {
      return {
        source: 'native',
        code: Number.parseInt(native[1]!, 10),
      }
    }
  }

  if (typeof record.code === 'number' && Number.isFinite(record.code)) {
    return {
      source: 'browser',
      code: record.code,
    }
  }

  if (typeof record.code === 'string' && /^\d+$/.test(record.code.trim())) {
    return {
      source: 'browser',
      code: Number.parseInt(record.code, 10),
    }
  }

  return null
}

const NATIVE_ERROR_KINDS: Record<number, LocationErrorKind> = {
  3: 'denied',
  7: 'services-disabled',
  8: 'denied',
  9: 'denied',
  10: 'timeout',
  14: 'unavailable',
  15: 'unavailable',
  16: 'services-disabled',
  17: 'services-disabled',
  18: 'unavailable',
  19: 'unavailable',
}

const BROWSER_ERROR_KINDS: Record<number, LocationErrorKind> = {
  1: 'denied',
  2: 'unavailable',
  3: 'timeout',
}

export function classifyLocationError(error: unknown): LocationErrorKind {
  const parsed = readLocationErrorCode(error)
  if (parsed) {
    const kind = parsed.source === 'native'
      ? NATIVE_ERROR_KINDS[parsed.code]
      : BROWSER_ERROR_KINDS[parsed.code]
    if (kind)
      return kind
  }

  const message = error && typeof error === 'object'
    ? (error as { message?: unknown }).message
    : undefined

  if (typeof message === 'string') {
    if (/timeout|timed out/i.test(message))
      return 'timeout'
    if (/not enabled|disabled|location services/i.test(message))
      return 'services-disabled'
    if (/unavailable|not available|not supported|not implemented/i.test(message))
      return 'unavailable'
    if (/denied|permission|restricted/i.test(message))
      return 'denied'
  }

  return 'unknown'
}
