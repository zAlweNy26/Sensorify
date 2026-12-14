# Product

## Register

product

## Users

Tech-savvy device owners: people who know what an accelerometer, RSSI, or
charge mode is and open Sensorify to inspect, compare, and troubleshoot their
own hardware. They are usually on their phone, sometimes at a workbench,
sometimes on the couch, often checking a reading in mixed ambient light. They
do not need onboarding; they need complete, precise, immediately legible data
and a clear answer when a sensor or permission is unavailable.

Job to be done: "Show me what this device can measure, right now, and let me
dig into the details without fighting the interface."

## Product Purpose

Sensorify turns a phone into a readable instrument panel for its own sensors
and system state. It surfaces live hardware readings (motion, environment,
position, battery, radios, storage, device specs) that the OS hides, and makes
availability gaps explicit. Success is a user opening any sensor and trusting
or understanding the reading and its specs within seconds, on the first try,
without raw dumps.

Ships as an Android/iOS app through Capacitor, with a browser build used for
preview and development.

## Brand Personality

Precise instrument. Calm, technical, confident — a calibrated handheld tool,
not a toy and not a demo. Voice is terse and factual: units always explicit,
no marketing fluff, no exclamation marks. Three words: precise, calm,
trustworthy. Emotional goal: the quiet confidence of a lab instrument that
boots instantly and reads true.

## Anti-references

- Generic AI dashboard: endless identical cards, gradient text, decorative
  glassmorphism, hero-metric templates.
- Cluttered dev tool: walls of monospace JSON, unstyled dumps, terminal cosplay.
- Corporate SaaS: salesy polish, stock imagery, marketing language.
- Neon-on-black hacker aesthetic.

## Design Principles

1. **The reading is the interface.** Chrome recedes; live values, units, and
   state dominate every screen.
2. **Instrument, not toy.** Precision is visible: tabular numbers, explicit
   units, ranges, timestamps and sampling context. No fake smoothing.
3. **Every value is auditable.** Min/max/avg, source, and spec details are one
   glance away; data is never encoded by color alone.
4. **Calm density.** Dense but orderly; hierarchy through spacing, alignment,
   and type weight rather than nested boxes.
5. **Native by default.** Touch-first targets, bottom-tab navigation, safe-area
   awareness, system theme respect, and reduced-motion alternatives.

## Accessibility & Inclusion

WCAG 2.2 AA throughout, plus colorblind-safe data encoding (labels, line
styles, and shapes in addition to color). Minimum 44x44px touch targets,
visible focus states, AA contrast in both light and dark themes, and a
reduced-motion alternative for every animation. All UI copy is localized.
