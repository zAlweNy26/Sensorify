import type { SensorSample } from './format'
import { Directory, Filesystem } from '@capacitor/filesystem'
import { Share } from '@capacitor/share'
import { hasText } from './format'
import { getAppPlatform } from './platform'
import { renderShareCard } from './shareCard'

export interface ShareChart {
  samples: SensorSample[]
  series: number
}

/** What a page shares. Leave out anything that identifies the user or their network. */
export interface ShareReading {
  value?: string
  unit?: string
  /** Names the value, when the page title does not. */
  label?: string
  rows: { label: string, value?: string | number | null }[]
  chart?: ShareChart
  /** When the value was read. Defaults to now. */
  time?: number
  demo?: boolean
}

export interface ShareCard {
  title: string
  value?: string
  unit?: string
  label?: string
  rows: { label: string, value: string }[]
  chart?: ShareChart
  time: string
  /** Marks sample data, so it can't pass for a real reading. */
  badge?: string
}

const SHARE_DIRECTORY = 'share'

/** The web plugin needs `navigator.share`, which some browsers lack. */
export function canShare(): boolean {
  return getAppPlatform() !== 'web' || typeof navigator.share === 'function'
}

export function shareText({ title, value, unit, label, rows, time, badge }: ShareCard): string {
  const reading = hasText(value)
    ? [value, unit].filter(Boolean).join(' ')
    : undefined
  return [
    `${title} · Sensorify${hasText(badge)
      ? ` (${badge})`
      : ''}`,
    reading !== undefined && [label, reading].filter(Boolean).join(': '),
    ...rows.map(row => `${row.label}: ${row.value}`),
    time,
  ].filter(Boolean).join('\n')
}

async function saveCardImage(card: ShareCard): Promise<string> {
  const data = await renderShareCard(card)

  // Only the latest image stays on the device. The folder is missing on the first share.
  await Filesystem.rmdir({
    path: SHARE_DIRECTORY,
    directory: Directory.Cache,
    recursive: true,
  }).catch(() => {})

  // A new name each time: other apps cache images by address and would show the old one.
  const { uri } = await Filesystem.writeFile({
    path: `${SHARE_DIRECTORY}/sensorify-${Date.now()}.png`,
    data,
    directory: Directory.Cache,
    recursive: true,
  })
  return uri
}

function isCancellation(cause: unknown): boolean {
  return cause instanceof Error
    && (cause.name === 'AbortError' || /cancel/i.test(cause.message))
}

/** Opens the share sheet. Closing it without sharing is not an error. */
export async function shareCard(card: ShareCard, dialogTitle: string): Promise<void> {
  // The web plugin ignores files.
  const files = getAppPlatform() === 'web'
    ? undefined
    : [await saveCardImage(card)]

  try {
    await Share.share({
      title: card.title,
      text: shareText(card),
      files,
      dialogTitle,
    })
  }
  catch (cause) {
    if (!isCancellation(cause))
      throw cause
  }
}
