import type { ShareCard, ShareChart } from './share'
import logo from '~/assets/logo.svg?raw'
import { hasText, isFiniteNumber } from './format'
import { SERIES_DASHES } from './sensors'

interface Block {
  height: number
  draw: (top: number) => void
}

interface TextStyle {
  size: number
  color: string
  maxWidth: number
  weight?: 400 | 500 | 600
  mono?: boolean
  align?: 'left' | 'right'
}

const WIDTH = 1080
const PADDING = 72
const CONTENT_WIDTH = WIDTH - PADDING * 2
const RIGHT = WIDTH - PADDING
const CHART_HEIGHT = 280
const ROW_HEIGHT = 84
const LOGO_SIZE = 60

// The card always uses the dark brand look, whatever the theme of the app.
const COLORS = {
  background: '#0b0e0c',
  border: '#242a26',
  brand: '#00e678',
  text: '#eef2ef',
  muted: '#a3aca6',
  warning: '#f2c25c',
}
const SERIES_COLORS = [
  '#00e678',
  '#f0cd85',
  '#c3a6f5',
  '#9dbdf7',
]

function seriesColor(index: number): string {
  return SERIES_COLORS[index % SERIES_COLORS.length]!
}

function fontOf(size: number, weight = 400, mono = false): string {
  return mono
    ? `${weight} ${size}px "DSEG7 Classic", "Barlow", sans-serif`
    : `${weight} ${size}px "Barlow", sans-serif`
}

/** Draws text that shrinks to fit, and returns its width. */
function drawText(
  context: CanvasRenderingContext2D,
  text: string,
  x: number,
  baseline: number,
  { size, color, maxWidth, weight, mono, align = 'left' }: TextStyle,
): number {
  context.font = fontOf(size, weight, mono)
  const width = context.measureText(text).width
  if (width > maxWidth)
    context.font = fontOf(size * maxWidth / width, weight, mono)

  context.fillStyle = color
  context.textAlign = align
  context.fillText(text, x, baseline)
  return Math.min(width, maxWidth)
}

function strokeSeries(context: CanvasRenderingContext2D, index: number, scale: number) {
  context.strokeStyle = seriesColor(index)
  context.lineWidth = 5
  context.lineCap = 'round'
  context.lineJoin = 'round'
  context.setLineDash((SERIES_DASHES[index % SERIES_DASHES.length] ?? '')
    .split(' ')
    .filter(Boolean)
    .map(length => Number(length) * scale))
  context.stroke()
  context.setLineDash([])
}

function drawChart(context: CanvasRenderingContext2D, { samples, series }: ShareChart, top: number) {
  const values = samples.flatMap(sample => sample.values).filter(isFiniteNumber)
  const min = values.reduce((a, b) => Math.min(a, b), Number.POSITIVE_INFINITY)
  const max = values.reduce((a, b) => Math.max(a, b), Number.NEGATIVE_INFINITY)
  const start = samples[0]!.t
  const duration = samples.at(-1)!.t - start || 1
  const x = (t: number) => PADDING + (t - start) / duration * CONTENT_WIDTH
  // A flat line sits in the middle.
  const y = (value: number) => top + CHART_HEIGHT * (max === min
    ? 0.5
    : (max - value) / (max - min))

  for (let index = 0; index < series; index += 1) {
    context.beginPath()
    for (const sample of samples) {
      const value = sample.values[index]
      if (isFiniteNumber(value))
        context.lineTo(x(sample.t), y(value))
    }
    strokeSeries(context, index, 3)
  }
}

function drawRow(context: CanvasRenderingContext2D, row: ShareCard['rows'][number], top: number, series?: number) {
  context.fillStyle = COLORS.border
  context.fillRect(PADDING, top, CONTENT_WIDTH, 2)

  const baseline = top + 56
  let left = PADDING
  if (series !== undefined) {
    context.beginPath()
    context.moveTo(left, baseline - 13)
    context.lineTo(left + 48, baseline - 13)
    strokeSeries(context, series, 2)
    left += 72
  }

  const labelWidth = drawText(context, row.label, left, baseline, {
    size: 38,
    color: COLORS.muted,
    maxWidth: CONTENT_WIDTH / 2,
  })
  drawText(context, row.value, RIGHT, baseline, {
    size: 38,
    weight: 500,
    mono: true,
    align: 'right',
    color: COLORS.text,
    maxWidth: RIGHT - left - labelWidth - 32,
  })
}

function drawValue(context: CanvasRenderingContext2D, { value = '', unit }: ShareCard, top: number) {
  // DSEG7 digits are a full em tall with no descender, so the baseline sits low in the block.
  const baseline = top + 158
  const unitWidth = hasText(unit)
    ? 260
    : 0
  const width = drawText(context, value, PADDING, baseline, {
    size: 150,
    weight: 600,
    mono: true,
    color: COLORS.brand,
    maxWidth: CONTENT_WIDTH - unitWidth,
  })
  if (hasText(unit)) {
    drawText(context, unit, PADDING + width + 24, baseline, {
      size: 56,
      mono: true,
      color: COLORS.muted,
      maxWidth: unitWidth - 24,
    })
  }
}

function blocksOf(context: CanvasRenderingContext2D, card: ShareCard, logoImage: HTMLImageElement): Block[] {
  const { title, label, value, chart, rows, time, badge } = card
  const blocks: Block[] = [
    {
      height: 92,
      draw(top) {
        const badgeWidth = hasText(badge)
          ? drawText(context, badge, RIGHT, top + 44, {
            size: 34,
            weight: 500,
            align: 'right',
            color: COLORS.warning,
            maxWidth: CONTENT_WIDTH / 2,
          }) + 32
          : 0
        drawText(context, title, PADDING, top + 44, {
          size: 50,
          weight: 600,
          color: COLORS.text,
          maxWidth: CONTENT_WIDTH - badgeWidth,
        })
      },
    },
  ]

  if (hasText(label)) {
    blocks.push({
      height: 44,
      draw: top => drawText(context, label, PADDING, top + 32, {
        size: 36,
        weight: 500,
        color: COLORS.muted,
        maxWidth: CONTENT_WIDTH,
      }),
    })
  }
  if (hasText(value)) {
    blocks.push({
      height: 188,
      draw: top => drawValue(context, card, top),
    })
  }
  if (chart && chart.samples.length > 1) {
    blocks.push({
      height: CHART_HEIGHT + 56,
      draw: top => drawChart(context, chart, top + 8),
    })
  }

  // With several lines in the chart, each row is also the legend of its line.
  const hasLegend = chart !== undefined && chart.series > 1
  blocks.push(...rows.map((row, index) => ({
    height: ROW_HEIGHT,
    draw: (top: number) => drawRow(context, row, top, hasLegend
      ? index
      : undefined),
  })))

  blocks.push({
    height: 100,
    draw(top) {
      const baseline = top + 82
      const brandWidth = drawText(context, 'Sensorify', RIGHT, baseline, {
        size: 38,
        weight: 600,
        align: 'right',
        color: COLORS.text,
        maxWidth: CONTENT_WIDTH / 3,
      })
      const logoLeft = RIGHT - brandWidth - LOGO_SIZE - 18
      context.drawImage(logoImage, logoLeft, baseline - 43, LOGO_SIZE, LOGO_SIZE)
      drawText(context, time, PADDING, baseline, {
        size: 34,
        color: COLORS.muted,
        maxWidth: logoLeft - PADDING - 32,
      })
    },
  })

  return blocks
}

/** The canvas does not wait for web fonts. Without them it uses the system ones. */
async function loadFonts(card: ShareCard) {
  const text = JSON.stringify({ ...card, chart: undefined })
  const fonts = [
    fontOf(40),
    fontOf(40, 500),
    fontOf(40, 600),
    fontOf(40, 400, true),
    fontOf(40, 500, true),
    fontOf(40, 600, true),
  ]
  await Promise.allSettled(fonts.map(async font => document.fonts.load(font, text)))
}

async function loadLogo(): Promise<HTMLImageElement> {
  const image = new Image(LOGO_SIZE, LOGO_SIZE)
  image.src = `data:image/svg+xml,${encodeURIComponent(logo)}`
  await image.decode()
  return image
}

/** Draws the card and returns it as a base64 PNG. */
export async function renderShareCard(card: ShareCard): Promise<string> {
  const canvas = document.createElement('canvas')
  const context = canvas.getContext('2d')
  if (!context)
    throw new Error('Canvas not available')

  const [logoImage] = await Promise.all([
    loadLogo(),
    loadFonts(card),
  ])
  const blocks = blocksOf(context, card, logoImage)

  canvas.width = WIDTH
  canvas.height = PADDING * 2 + blocks.reduce((sum, block) => sum + block.height, 0)
  context.fillStyle = COLORS.background
  context.fillRect(0, 0, canvas.width, canvas.height)

  let top = PADDING
  for (const block of blocks) {
    block.draw(top)
    top += block.height
  }

  return canvas.toDataURL('image/png').split(',')[1]!
}
