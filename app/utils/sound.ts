export type SoundBand = 'veryQuiet' | 'quiet' | 'moderate' | 'loud' | 'nearMax'

// Relative to the plugin's fixed reference, not calibrated: the top band ends near +21.7 dB.
const BAND_LIMITS: [number, SoundBand][] = [
  [-30, 'veryQuiet'],
  [-15, 'quiet'],
  [0, 'moderate'],
  [15, 'loud'],
]

/** Decibels are logarithmic, so the average follows sound energy: loud moments weigh more. */
export function energyAverage(decibels: number[]): number {
  const energy = decibels.reduce((sum, level) => sum + 10 ** (level / 10), 0)
  return 10 * Math.log10(energy / decibels.length)
}

export function soundBand(decibels: number): SoundBand {
  return BAND_LIMITS.find(([limit]) => decibels < limit)?.[1] ?? 'nearMax'
}
