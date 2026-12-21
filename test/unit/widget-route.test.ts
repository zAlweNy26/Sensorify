import { describe, expect, it } from 'vitest'
import { widgetRouteFromUrl } from '../../app/utils/widget-route'

describe('widget deep links', () => {
  it('opens the compass and level pages', () => {
    expect(widgetRouteFromUrl('it.alwe.sensorify://sensor/absoluteOrientation')).toBe('/sensor/absoluteOrientation')
    expect(widgetRouteFromUrl('it.alwe.sensorify://sensor/accelerometer')).toBe('/sensor/accelerometer')
  })

  it('ignores other schemes, hosts and sensors', () => {
    expect(widgetRouteFromUrl('https://example.com/sensor/accelerometer')).toBeNull()
    expect(widgetRouteFromUrl('it.alwe.sensorify://other/accelerometer')).toBeNull()
    expect(widgetRouteFromUrl('it.alwe.sensorify://sensor/gyroscope')).toBeNull()
    expect(widgetRouteFromUrl('it.alwe.sensorify://sensor/accelerometer/extra')).toBeNull()
  })

  it('ignores text that is not a URL', () => {
    expect(widgetRouteFromUrl('not a url')).toBeNull()
  })

  it('needs the exact scheme with its slashes', () => {
    expect(widgetRouteFromUrl('it.alwe.sensorify:sensor/accelerometer')).toBeNull()
    expect(widgetRouteFromUrl(' it.alwe.sensorify://sensor/accelerometer')).toBeNull()
  })
})
