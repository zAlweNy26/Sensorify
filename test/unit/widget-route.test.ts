import { describe, expect, it } from 'vitest'
import { widgetRouteFromUrl } from '../../app/utils/widget-route'

describe('widget deep links', () => {
  it('opens the compass and level pages', () => {
    expect(widgetRouteFromUrl('it.alwe.sensorify://sensor/absoluteOrientation')).toBe('/sensor/absoluteOrientation')
    expect(widgetRouteFromUrl('it.alwe.sensorify://sensor/accelerometer')).toBe('/sensor/accelerometer')
  })

  it('opens the connection page from the network widget and the system page from the storage widget', () => {
    expect(widgetRouteFromUrl('it.alwe.sensorify://connection')).toBe('/connection')
    expect(widgetRouteFromUrl('it.alwe.sensorify://system')).toBe('/system')
  })

  it('rejects the connection and system pages with a path, query or fragment, and look-alike routes', () => {
    expect(widgetRouteFromUrl('it.alwe.sensorify://connection/')).toBeNull()
    expect(widgetRouteFromUrl('it.alwe.sensorify://connection/wifi')).toBeNull()
    expect(widgetRouteFromUrl('it.alwe.sensorify://system?x=1')).toBeNull()
    expect(widgetRouteFromUrl('it.alwe.sensorify://system#x')).toBeNull()
    expect(widgetRouteFromUrl('it.alwe.sensorify://settings')).toBeNull()
    expect(widgetRouteFromUrl('it.alwe.sensorify://sensor/connection')).toBeNull()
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

  it('rejects a route with a query, fragment, extra path or user', () => {
    expect(widgetRouteFromUrl('it.alwe.sensorify://sensor/accelerometer?x=1')).toBeNull()
    expect(widgetRouteFromUrl('it.alwe.sensorify://sensor/accelerometer#x')).toBeNull()
    expect(widgetRouteFromUrl('it.alwe.sensorify://sensor/gyroscope/../accelerometer')).toBeNull()
    expect(widgetRouteFromUrl('it.alwe.sensorify://user@sensor/accelerometer')).toBeNull()
  })

  it('rejects a link without the scheme slashes or with leading space', () => {
    expect(widgetRouteFromUrl('it.alwe.sensorify:sensor/accelerometer')).toBeNull()
    expect(widgetRouteFromUrl(' it.alwe.sensorify://sensor/accelerometer')).toBeNull()
  })
})
