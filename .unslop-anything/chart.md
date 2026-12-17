# Sensorify chart

## Stack

Nuxt 4 + Vue 3 + Nuxt UI 4 + Tailwind CSS 4 + TypeScript. Capacitor 9 for Android and iOS, with the browser build used as a preview. Vitest with @nuxt/test-utils. Package manager: bun.

## Platforms

Android, iOS, and web preview. Primary use is on a phone.

## Visits

on

## Top tasks

- See what the device can measure right now and check the key readings.
- Read a live sensor value, chart, stats, and specs.
- Inspect battery, network, system, camera, GPS, and sound hardware.
- Understand why a sensor or permission is unavailable.
- Adjust units, chart window, sampling rate, language, theme, and demo mode.

## Users and context

Technical device owners inspecting, comparing, and troubleshooting their own hardware, usually on a phone at a workbench, on a couch, or in mixed ambient light. They need complete, precise, legible data and a clear answer when a sensor or permission is unavailable.

## Brand

- North Star: Pocket Calibrator — a precise, calm, trustworthy handheld instrument.
- Color: signal green (bright in dark mode, deep in light mode), ember amber only for charging, warnings, and the demo badge; graphite and cool paper neutrals.
- Type: IBM Plex Sans for UI and IBM Plex Mono for data, units, and display readouts.
- Shape: flat tonal elevation, hairline borders, no decorative shadows, tabular numbers, explicit units.
- Voice: terse, factual, calibrated; no marketing fluff or exclamation marks.
- Keep: signal green, IBM Plex Sans/Mono, mono tabular data, hairline rows, the signature instrument chart, all five locale catalogs, and the Pocket Calibrator instrument-panel identity.

## Accepted

- Green sensor icon tiles on the home screen (`app/pages/index.vue`) — part of the signal-green brand system per DESIGN.md; detector icon-tile hit is waived.
- Filled/unfilled meter ticks use green versus muted accent, paired with a numeric percentage and `role="progressbar"` `aria-valuenow`.

## Off limits

- Keep navigation structure and routes (Home, Missing, Settings, side rail, bottom tabs; no route naming changes).
- Keep all existing controls, gestures, links, form fields, handlers, and test ids.
- Do not change business logic, data flow, or analytics.
- Do not add dependencies or replace Nuxt UI primitives with custom implementations.
