import { describe, expect, it } from 'vitest'
import { cardinal, headingDegrees, smoothAngle, tiltFromAccel } from '../../app/utils/orientation'

const G = 9.81

describe('compass heading', () => {
  it('turns the azimuth in radians into 0 to 360 degrees', () => {
    expect(headingDegrees(0)).toBe(0)
    expect(headingDegrees(Math.PI / 2)).toBeCloseTo(90)
    expect(headingDegrees(Math.PI)).toBeCloseTo(180)
  })

  it('maps negative azimuths to the western half', () => {
    expect(headingDegrees(-Math.PI / 2)).toBeCloseTo(270)
    expect(headingDegrees(-0.01)).toBeGreaterThan(359)
  })

  it('adds the screen rotation, so the top of the screen points the way shown', () => {
    expect(headingDegrees(-Math.PI / 2, 90)).toBeCloseTo(0)
    expect(headingDegrees(0, 270)).toBeCloseTo(270)
  })
})

describe('cardinal points', () => {
  it.each([
    [0, 'n'],
    [22.4, 'n'],
    [22.5, 'ne'],
    [90, 'e'],
    [135, 'se'],
    [180, 's'],
    [225, 'sw'],
    [270, 'w'],
    [315, 'nw'],
    [337.4, 'nw'],
    [337.5, 'n'],
    [359.9, 'n'],
    [-45, 'nw'],
  ])('names %s degrees %s', (degrees, point) => {
    expect(cardinal(degrees)).toBe(point)
  })
})

describe('tilt from the accelerometer', () => {
  it('reads 0 degrees with the phone flat, face up or face down', () => {
    for (const z of [G, -G]) {
      const { pitch, roll } = tiltFromAccel([0, 0, z])
      expect(pitch).toBeCloseTo(0)
      expect(roll).toBeCloseTo(0)
    }
  })

  it('reads 90 degrees front to back with the phone standing up', () => {
    const { pitch, roll } = tiltFromAccel([0, G, 0])

    expect(pitch).toBeCloseTo(90)
    expect(roll).toBeCloseTo(0)
  })

  it('reads side tilt with the sign of the raised edge', () => {
    const side = Math.SQRT1_2 * G

    expect(tiltFromAccel([side, 0, side]).roll).toBeCloseTo(45)
    expect(tiltFromAccel([-side, 0, side]).roll).toBeCloseTo(-45)
  })

  it('reads 0 degrees for missing or empty readings', () => {
    expect(tiltFromAccel([])).toEqual({ pitch: 0, roll: 0 })
  })
})

describe('angle smoothing', () => {
  it('moves part of the way to the new angle', () => {
    expect(smoothAngle(10, 20, 0.5)).toBeCloseTo(15)
  })

  it('takes the short way across north', () => {
    expect(smoothAngle(359, 1, 0.5)).toBeCloseTo(0)
    expect(smoothAngle(1, 359, 0.5)).toBeCloseTo(0)
    expect(smoothAngle(350, 10, 0.25)).toBeCloseTo(355)
  })

  it('jumps straight to the new angle with a factor of 1', () => {
    expect(smoothAngle(359, 1, 1)).toBeCloseTo(1)
  })
})
