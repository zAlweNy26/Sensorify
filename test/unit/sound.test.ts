import { describe, expect, it } from 'vitest'
import { energyAverage, soundBand } from '../../app/utils/sound'

describe('sound energy average', () => {
  it('averages the sound energy, not the decibels', () => {
    expect(energyAverage([-10, 10])).toBeCloseTo(7.03, 2)
  })

  it('returns the same level for equal readings', () => {
    expect(energyAverage([-6, -6, -6])).toBeCloseTo(-6, 10)
  })
})

describe('sound bands', () => {
  it.each([
    [-60, 'veryQuiet'],
    [-30.01, 'veryQuiet'],
    [-30, 'quiet'],
    [-15.01, 'quiet'],
    [-15, 'moderate'],
    [-0.01, 'moderate'],
    [0, 'loud'],
    [14.99, 'loud'],
    [15, 'nearMax'],
    [21.7, 'nearMax'],
  ])('puts %s dB in the %s band', (decibels, band) => {
    expect(soundBand(decibels)).toBe(band)
  })
})
