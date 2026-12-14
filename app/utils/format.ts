export interface SensorSample {
  t: number
  values: number[]
}

export interface SeriesStats {
  min: number | null
  max: number | null
  avg: number | null
}

export interface TickScale {
  min: number
  max: number
  step: number
  ticks: number[]
}

export function formatNumber(value: number | null | undefined, locale: string, decimals = 2): string {
  if (value === null || value === undefined || !Number.isFinite(value))
    return '—'

  return new Intl.NumberFormat(locale, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value)
}

export function formatCompactNumber(value: number, locale: string, maximumFractionDigits = 1): string {
  return new Intl.NumberFormat(locale, {
    maximumFractionDigits,
  }).format(value)
}

export function formatBytes(value: number | null | undefined, locale: string): string {
  if (value === null || value === undefined || !Number.isFinite(value) || value < 0)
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
  return `${formatCompactNumber(size, locale, decimals)} ${units[unit]}`
}

export function formatFrequency(value: number | null | undefined, locale: string): string {
  if (value === null || value === undefined || !Number.isFinite(value))
    return '—'

  if (value >= 1e9)
    return `${formatCompactNumber(value / 1e9, locale, 2)} GHz`

  if (value >= 1e6)
    return `${formatCompactNumber(value / 1e6, locale, 0)} MHz`

  return `${formatCompactNumber(value, locale, 0)} Hz`
}

export function formatMicroseconds(value: number | null | undefined, locale: string): string {
  if (value === null || value === undefined || !Number.isFinite(value))
    return '—'

  if (value >= 1000) {
    return `${formatCompactNumber(value / 1000, locale, value >= 10000
      ? 0
      : 1)} ms`
  }

  return `${formatCompactNumber(value, locale, 0)} µs`
}

export function seriesStats(samples: SensorSample[], index: number): SeriesStats {
  let min: number | null = null
  let max: number | null = null
  let sum = 0
  let count = 0

  for (const sample of samples) {
    const value = sample.values[index]
    if (value === undefined || !Number.isFinite(value))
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

export function niceScale(min: number, max: number, tickCount = 4): TickScale {
  if (!Number.isFinite(min) || !Number.isFinite(max)) {
    return {
      min: 0,
      max: 1,
      step: 0.25,
      ticks: [0, 0.25, 0.5, 0.75, 1],
    }
  }

  if (min === max) {
    const pad = Math.abs(min) > 0
      ? Math.abs(min) * 0.1
      : 1
    min -= pad
    max += pad
  }

  const rawStep = (max - min) / Math.max(1, tickCount)
  const magnitude = 10 ** Math.floor(Math.log10(rawStep))
  const normalized = rawStep / magnitude
  const step = (normalized <= 1
    ? 1
    : normalized <= 2
      ? 2
      : normalized <= 5
        ? 5
        : 10) * magnitude
  const niceMin = Number((Math.floor(min / step) * step).toFixed(10))
  const niceMax = Number((Math.ceil(max / step) * step).toFixed(10))

  const ticks: number[] = []
  for (let value = niceMin; value <= niceMax + step / 2; value += step)
    ticks.push(Number(value.toFixed(10)))

  return {
    min: niceMin,
    max: niceMax,
    step,
    ticks,
  }
}

export function clampPercent(value: number | null | undefined): number {
  if (value === null || value === undefined || !Number.isFinite(value))
    return 0

  return Math.min(100, Math.max(0, value))
}

export function cleanValue(value: string | null | undefined): string {
  if (!value || !value.trim() || /^unknown$/i.test(value.trim()))
    return '—'

  return value
}
