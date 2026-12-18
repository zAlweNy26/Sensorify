import type { ShareCard } from '~/utils/share'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { renderShareCard } from '~/utils/shareCard'

/** The test DOM has no canvas, so this records what the card draws. */
function fakeContext() {
  return {
    font: '',
    fillStyle: '',
    strokeStyle: '',
    textAlign: 'left',
    lineWidth: 1,
    lineCap: 'butt',
    lineJoin: 'miter',
    // Every character is 30px wide, so long text has to shrink.
    measureText: vi.fn((text: string) => ({ width: text.length * 30 })),
    fillText: vi.fn<(text: string, x: number, y: number) => void>(),
    fillRect: vi.fn(),
    beginPath: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn<(x: number, y: number) => void>(),
    stroke: vi.fn(),
    setLineDash: vi.fn<(segments: number[]) => void>(),
    drawImage: vi.fn(),
  }
}

let context: ReturnType<typeof fakeContext> | null
const canvas = {
  width: 0,
  height: 0,
  getContext: () => context,
  toDataURL: () => 'data:image/png;base64,CARD',
}
const loadFont = vi.fn(async () => [])

class FakeImage {
  src = ''
  constructor(public width: number, public height: number) {}
  async decode() {}
}

function card(overrides: Partial<ShareCard> = {}): ShareCard {
  return {
    title: 'Accelerometer',
    rows: [
      { label: 'Minimum', value: '0.1 m/s²' },
    ],
    time: '18 Dec 2026, 10:00',
    ...overrides,
  }
}

function drawnTexts(): string[] {
  return context!.fillText.mock.calls.map(([text]) => text)
}

beforeEach(() => {
  context = fakeContext()
  const createElement = document.createElement.bind(document)
  vi.spyOn(document, 'createElement').mockImplementation(tag => tag === 'canvas'
    ? canvas as unknown as HTMLCanvasElement
    : createElement(tag))
  vi.stubGlobal('Image', FakeImage)
  Object.defineProperty(document, 'fonts', {
    configurable: true,
    value: { load: loadFont },
  })
})

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

describe('share card', () => {
  it('draws every part of a full card and returns base64', async () => {
    const result = await renderShareCard(card({
      badge: 'Sample data',
      label: 'A very long label that has to shrink to fit on the card',
      value: '9.81',
      unit: 'm/s²',
      chart: {
        series: 2,
        samples: [
          {
            t: 0,
            values: [1, 4],
          },
          {
            t: 50,
            values: [Number.NaN, 5],
          },
          {
            t: 100,
            values: [3, 6],
          },
        ],
      },
      rows: [
        { label: 'X', value: '1' },
        { label: 'Y', value: '2' },
      ],
    }))

    expect(result).toBe('CARD')
    expect(canvas.width).toBe(1080)
    expect(drawnTexts()).toEqual(expect.arrayContaining([
      'Sample data',
      'Accelerometer',
      '9.81',
      'm/s²',
      'X',
      'Sensorify',
    ]))
    // The second line is dashed, scaled for the chart and the legend.
    expect(context!.setLineDash).toHaveBeenCalledWith([18, 12])
    expect(context!.setLineDash).toHaveBeenCalledWith([12, 8])
    // The NaN sample leaves a gap: 2 points for line 1, 3 for line 2.
    expect(context!.lineTo).toHaveBeenCalledTimes(5 + 2)
    expect(loadFont).toHaveBeenCalledTimes(6)
  })

  it('leaves out the parts a card does not have', async () => {
    await renderShareCard(card({
      value: '42',
      chart: {
        series: 1,
        samples: [
          {
            t: 0,
            values: [1],
          },
        ],
      },
    }))

    expect(drawnTexts()).toEqual([
      'Accelerometer',
      '42',
      'Minimum',
      '0.1 m/s²',
      'Sensorify',
      '18 Dec 2026, 10:00',
    ])
    // One sample is no chart, and one line needs no legend.
    expect(context!.lineTo).not.toHaveBeenCalled()
    expect(canvas.height).toBe(72 * 2 + 92 + 188 + 84 + 100)
  })

  it('draws a flat line in the middle of the chart', async () => {
    await renderShareCard(card({
      rows: [],
      chart: {
        series: 1,
        samples: [
          {
            t: 5,
            values: [2],
          },
          {
            t: 5,
            values: [2],
          },
        ],
      },
    }))

    const heights = context!.lineTo.mock.calls.map(([, y]) => y)
    expect(new Set(heights).size).toBe(1)
    expect(context!.setLineDash).toHaveBeenCalledWith([])
  })

  it('fails when the canvas has no 2D context', async () => {
    context = null
    await expect(renderShareCard(card())).rejects.toThrow('Canvas not available')
  })
})
