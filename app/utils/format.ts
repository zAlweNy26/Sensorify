export interface SensorSample {
  t: number
  values: number[]
}

export interface SeriesStats {
  min: number | null
  max: number | null
  avg: number | null
}

/** Intl formatters are slow to build, and readings re-render every second or faster. */
export function cachedFormatter<T>({ cache, key, create }: { cache: Map<string, T>, key: string, create: () => T }): T {
  const cached = cache.get(key)
  if (cached !== undefined)
    return cached

  const formatter = create()
  cache.set(key, formatter)
  return formatter
}

const numberFormats = new Map<string, Intl.NumberFormat>()

export function numberFormat(locale: string, options: Intl.NumberFormatOptions): Intl.NumberFormat {
  return cachedFormatter({
    cache: numberFormats,
    key: `${locale}:${JSON.stringify(options)}`,
    create: () => new Intl.NumberFormat(locale, options),
  })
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

/** The stats of the first `count` series, in one pass over the samples. */
export function allSeriesStats(samples: SensorSample[], count: number): SeriesStats[] {
  const totals = Array.from({ length: count }, () => ({
    min: Number.POSITIVE_INFINITY,
    max: Number.NEGATIVE_INFINITY,
    sum: 0,
    count: 0,
  }))

  for (const sample of samples) {
    for (const [index, total] of totals.entries()) {
      const value = sample.values[index]
      if (!isFiniteNumber(value))
        continue

      total.min = Math.min(total.min, value)
      total.max = Math.max(total.max, value)
      total.sum += value
      total.count += 1
    }
  }

  return totals.map(total => total.count > 0
    ? { min: total.min, max: total.max, avg: total.sum / total.count }
    : { min: null, max: null, avg: null })
}

export function seriesStats(samples: SensorSample[], index: number): SeriesStats {
  return allSeriesStats(samples, index + 1)[index]!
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
