// The only widget links: the app scheme, then one of the two sensor pages the widgets open.
const WIDGET_LINK = /^it\.alwe\.sensorify:\/\/(sensor\/(?:absoluteOrientation|accelerometer))$/

/** Maps a widget link to its in-app route. Any other link, such as one with a query or an extra path, gives null. */
export function widgetRouteFromUrl(url: string): string | null {
  const route = WIDGET_LINK.exec(url)?.[1]
  return route === undefined
    ? null
    : `/${route}`
}
