// The only widget links: the app scheme, then a page a widget opens. Compass and level open their sensor pages,
// the network widget opens the connection page and the storage and RAM widget opens the system page.
const WIDGET_LINK = /^it\.alwe\.sensorify:\/\/(sensor\/(?:absoluteOrientation|accelerometer)|connection|system)$/

/** Maps a widget link to its in-app route. Any other link, such as one with a query or an extra path, gives null. */
export function widgetRouteFromUrl(url: string): string | null {
  const route = WIDGET_LINK.exec(url)?.[1]
  return route === undefined
    ? null
    : `/${route}`
}
