export interface SensorSample {
  t: number
  values: number[]
}

export interface SeriesStats {
  min: number | null
  max: number | null
  avg: number | null
}

const numberFormats = new Map<string, Intl.NumberFormat>()

export function numberFormat(locale: string, options: Intl.NumberFormatOptions): Intl.NumberFormat {
  const key = `${locale}:${JSON.stringify(options)}`
  const cached = numberFormats.get(key)
  if (cached)
    return cached

  const formatter = new Intl.NumberFormat(locale, options)
  numberFormats.set(key, formatter)
  return formatter
}

export function isFiniteNumber(value: number | null | undefined): value is number {
  return typeof value === 'number' && Number.isFinite(value)
}

export function hasText(value: string | null | undefined): value is string {
  return value !== undefined && value !== null && value !== ''
}

export function toErrorMessage(cause: unknown): string {
  return cause instanceof Error
    ? cause.message
    : String(cause)
}

export function formatFixed(value: number | null | undefined, locale: string, decimals: number): string {
  if (!isFiniteNumber(value))
    return '—'

  return numberFormat(locale, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value)
}

export function formatBytes(value: number | null | undefined, locale: string): string {
  if (!isFiniteNumber(value) || value < 0)
    return '—'

  const units = ['B', 'KB', 'MB', 'GB', 'TB']
  let size = value
  let unit = 0

  while (size >= 1024 && unit < units.length - 1) {
    size /= 1024
    unit += 1
  }

  const decimals = unit === 0
    ? 0
    : size >= 100
      ? 0
      : size >= 10
        ? 1
        : 2
  return `${numberFormat(locale, { maximumFractionDigits: decimals }).format(size)} ${units[unit]}`
}

export function formatFrequency(value: number | null | undefined, locale: string): string {
  if (!isFiniteNumber(value))
    return '—'

  if (value >= 1e9)
    return `${numberFormat(locale, { maximumFractionDigits: 2 }).format(value / 1e9)} GHz`

  if (value >= 1e6)
    return `${numberFormat(locale, { maximumFractionDigits: 0 }).format(value / 1e6)} MHz`

  return `${numberFormat(locale, { maximumFractionDigits: 0 }).format(value)} Hz`
}

export function formatPatchDate(value: string | null | undefined, locale: string): string | null | undefined {
  if (!hasText(value) || !/^\d{4}-\d{2}-\d{2}$/.test(value))
    return value

  const date = new Date(`${value}T00:00:00Z`)
  if (Number.isNaN(date.getTime()))
    return value

  const formatLocale = locale === 'en'
    ? 'en-GB'
    : locale

  return new Intl.DateTimeFormat(formatLocale, {
    dateStyle: 'long',
    timeZone: 'UTC',
  }).format(date)
}

export function formatMicroseconds(value: number | null | undefined, locale: string): string {
  if (!isFiniteNumber(value))
    return '—'

  if (value >= 1000) {
    const decimals = value >= 10000
      ? 0
      : 1
    return `${numberFormat(locale, { maximumFractionDigits: decimals }).format(value / 1000)} ms`
  }

  return `${numberFormat(locale, { maximumFractionDigits: 0 }).format(value)} µs`
}

export function arithmeticMean(values: number[]): number {
  return values.reduce((sum, value) => sum + value, 0) / values.length
}

export function seriesStats(samples: SensorSample[], index: number): SeriesStats {
  let min: number | null = null
  let max: number | null = null
  let sum = 0
  let count = 0

  for (const sample of samples) {
    const value = sample.values[index]
    if (!isFiniteNumber(value))
      continue

    min = min === null
      ? value
      : Math.min(min, value)
    max = max === null
      ? value
      : Math.max(max, value)
    sum += value
    count += 1
  }

  return {
    min,
    max,
    avg: count > 0
      ? sum / count
      : null,
  }
}

export function clampPercent(value: number | null | undefined): number {
  if (!isFiniteNumber(value))
    return 0

  return Math.min(100, Math.max(0, value))
}

export function cleanValue(value: string | number | null | undefined): string {
  if (value === null || value === undefined)
    return '—'

  const text = String(value)
  if (!text.trim() || /^unknown$/i.test(text.trim()))
    return '—'

  return text
}
