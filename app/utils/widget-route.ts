const WIDGET_PREFIX = 'it.alwe.sensorify://'

// Only the pages the widgets open. A link cannot reach any other route.
const WIDGET_ROUTES = new Set([
  '/sensor/absoluteOrientation',
  '/sensor/accelerometer',
])

/** Maps a widget link to an allowed in-app route; any other link gives null. */
export function widgetRouteFromUrl(url: string): string | null {
  // Checked before parsing: the URL parser accepts forms such as a missing "//" that are not widget links.
  if (!url.startsWith(WIDGET_PREFIX))
    return null

  let parsed: URL
  try {
    parsed = new URL(url)
  }
  catch {
    // URL.canParse is missing in older WebViews, so parsing errors are handled here.
    return null
  }

  // With a custom scheme the sensor name is parsed as the host, so the route is rebuilt from both parts.
  const route = `/${parsed.host}${parsed.pathname}`
  return WIDGET_ROUTES.has(route)
    ? route
    : null
}
