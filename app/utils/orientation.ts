export const CARDINAL_POINTS = [
  'n',
  'ne',
  'e',
  'se',
  's',
  'sw',
  'w',
  'nw',
] as const

export type CardinalPoint = (typeof CARDINAL_POINTS)[number]

export interface Tilt {
  /** Front to back, positive when the top edge is raised. */
  pitch: number
  /** Side to side, positive when the right edge is raised. */
  roll: number
}

const DEGREES_PER_RADIAN = 180 / Math.PI

export function normalizeDegrees(degrees: number): number {
  return ((degrees % 360) + 360) % 360
}

/** The azimuth follows the phone in portrait; the screen angle turns it to the top of the screen. */
export function headingDegrees(azimuth: number, screenAngle = 0): number {
  return normalizeDegrees(azimuth * DEGREES_PER_RADIAN + screenAngle)
}

export function cardinal(degrees: number): CardinalPoint {
  const index = Math.round(normalizeDegrees(degrees) / 45) % CARDINAL_POINTS.length
  return CARDINAL_POINTS[index]!
}

export function tiltFromAccel([x = 0, y = 0, z = 0]: readonly number[]): Tilt {
  return {
    pitch: Math.atan2(y, Math.hypot(x, z)) * DEGREES_PER_RADIAN,
    roll: Math.atan2(x, Math.hypot(y, z)) * DEGREES_PER_RADIAN,
  }
}

export function smoothAngle(previous: number, next: number, factor: number): number {
  const delta = normalizeDegrees(next - previous + 180) - 180
  return normalizeDegrees(previous + delta * factor)
}
