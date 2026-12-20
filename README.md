# Sensorify

See what your phone can sense. Sensorify lists every sensor on your device and shows its live readings with clear charts, plus a compass, a level, a sound meter and your GPS position on a map.

[Get it on Google Play](https://play.google.com/store/apps/details?id=it.alwe.sensorify)

## Screenshots

| Home | Sensor chart | Level | Compass |
|:---:|:---:|:---:|:---:|
| <img src="docs/screenshots/home.png" width="200" alt="Home screen with device tiles and the sensor list"> | <img src="docs/screenshots/sensor-chart.png" width="200" alt="Gyroscope page with a live chart"> | <img src="docs/screenshots/sensor-level.png" width="200" alt="Accelerometer page with the bubble level"> | <img src="docs/screenshots/sensor-compass.png" width="200" alt="Orientation page with the compass"> |
| Device tiles and every sensor, by group | Live values, chart and min, average and max | Bubble level on the accelerometer page | Compass on the orientation page |

| Sound meter | GPS | Settings | Missing sensor |
|:---:|:---:|:---:|:---:|
| <img src="docs/screenshots/sound.png" width="200" alt="Sound meter with a level chart"> | <img src="docs/screenshots/gps.png" width="200" alt="GPS page with map preview and coordinates"> | <img src="docs/screenshots/settings.png" width="200" alt="Settings page"> | <img src="docs/screenshots/sensors-missing-index.png" width="200" alt="Unavailable page listing the sensors the device doesn't report"> |
| Relative sound level over time | Map preview, coordinates and accuracy | Theme, language, units and chart options | Sensors your device doesn't have |

Screenshots use the built-in sample data, not a real device. The missing-sensors list shows what a desktop browser reports, since the sample data has every sensor.

## What it does

- **Sensors:** motion, position, environment and activity sensors, each with a short plain explanation, live values, a chart and statistics.
- **Compass and level:** right inside the orientation and accelerometer pages.
- **Sound meter:** a relative noise level in decibels with a live chart.
- **GPS:** your position on a map, with coordinates, altitude, speed and accuracy.
- **Device info:** battery, network, storage, cameras and system details.
- **Missing sensors:** a list of the sensors your device doesn't report.
- **Share:** turn a reading into an image card to share.
- **Settings:** light or dark theme, metric or imperial units, chart window, sampling rate, keep the screen awake.
- **Languages:** English, Italian, German, Spanish and French.

## Development

Sensorify is a Nuxt app wrapped in Capacitor for Android and iOS. It uses [Bun](https://bun.sh).

Install the dependencies:

```bash
bun install
```

Start the development server on `http://localhost:3000`:

```bash
bun run dev
```

Add `?demo` to the URL (for example `http://localhost:3000/?demo`) to see every page with sample data. Demo mode works only in development.

Check the code:

```bash
bun run lint
bun run typecheck
bun run test --run
```

## Build

Build the web app into `.output/public`:

```bash
bun run generate
```

Build and run on a device:

```bash
bun run mobile:android
bun run mobile:ios
```
