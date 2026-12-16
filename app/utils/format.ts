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
  return `${new Intl.NumberFormat(locale, { maximumFractionDigits: decimals }).format(size)} ${units[unit]}`
}

export function formatFrequency(value: number | null | undefined, locale: string): string {
  if (value === null || value === undefined || !Number.isFinite(value))
    return '—'

  if (value >= 1e9)
    return `${new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }).format(value / 1e9)} GHz`

  if (value >= 1e6)
    return `${new Intl.NumberFormat(locale, { maximumFractionDigits: 0 }).format(value / 1e6)} MHz`

  return `${new Intl.NumberFormat(locale, { maximumFractionDigits: 0 }).format(value)} Hz`
}

export function formatMicroseconds(value: number | null | undefined, locale: string): string {
  if (value === null || value === undefined || !Number.isFinite(value))
    return '—'

  if (value >= 1000) {
    const decimals = value >= 10000
      ? 0
      : 1
    return `${new Intl.NumberFormat(locale, { maximumFractionDigits: decimals }).format(value / 1000)} ms`
  }

  return `${new Intl.NumberFormat(locale, { maximumFractionDigits: 0 }).format(value)} µs`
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

export function cleanValue(value: string | number | null | undefined): string {
  if (value === null || value === undefined)
    return '—'

  const text = String(value)
  if (!text.trim() || /^unknown$/i.test(text.trim()))
    return '—'

  return text
}
