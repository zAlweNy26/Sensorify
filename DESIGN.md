---
name: Sensorify
description: A precise handheld instrument for the sensors inside your phone.
colors:
  signal-cyan: "oklch(0.53 0.105 214)"
  signal-cyan-bright: "oklch(0.78 0.115 210)"
  ember-amber: "oklch(0.84 0.16 85)"
  graphite-bg: "oklch(0.16 0.006 250)"
  graphite-surface: "oklch(0.20 0.008 250)"
  graphite-line: "oklch(0.255 0.01 250)"
  ink-bright: "oklch(0.96 0.003 240)"
  ink-muted: "oklch(0.74 0.01 240)"
  paper-bg: "oklch(0.968 0.004 230)"
  paper-surface: "oklch(0.995 0.002 230)"
  paper-line: "oklch(0.885 0.007 230)"
  ink-dark: "oklch(0.2 0.014 250)"
  ink-dark-muted: "oklch(0.47 0.01 240)"
  state-ok: "oklch(0.5 0.11 165)"
  state-warn: "oklch(0.55 0.13 70)"
  state-danger: "oklch(0.52 0.17 25)"
typography:
  display:
    fontFamily: "IBM Plex Mono, ui-monospace, monospace"
    fontSize: "60px"
    fontWeight: 600
    lineHeight: 1
    letterSpacing: "-0.05em"
  headline:
    fontFamily: "IBM Plex Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "18px"
    fontWeight: 600
    lineHeight: 1.3
  title:
    fontFamily: "IBM Plex Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 600
    lineHeight: 1.35
  body:
    fontFamily: "IBM Plex Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "IBM Plex Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 500
    lineHeight: 1.3
  data:
    fontFamily: "IBM Plex Mono, ui-monospace, monospace"
    fontSize: "14px"
    fontWeight: 500
    lineHeight: 1.4
    fontFeature: "tnum"
rounded:
  sm: "6px"
  md: "8px"
  lg: "12px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "20px"
  2xl: "24px"
components:
  icon-button:
    backgroundColor: "{colors.paper-bg}"
    textColor: "{colors.ink-dark-muted}"
    rounded: "{rounded.md}"
    size: "36px"
  icon-button-hover:
    backgroundColor: "{colors.paper-surface}"
  segment-active:
    backgroundColor: "{colors.paper-bg}"
    textColor: "{colors.signal-cyan}"
    rounded: "{rounded.sm}"
  chip:
    backgroundColor: "{colors.paper-surface}"
    textColor: "{colors.ink-dark-muted}"
    rounded: "999px"
  data-row:
    backgroundColor: "{colors.paper-bg}"
    textColor: "{colors.ink-dark}"
    height: "40px"
  readout:
    textColor: "{colors.ink-dark}"
    typography: "{typography.display}"
  nav-active:
    textColor: "{colors.signal-cyan}"
    height: "64px"
---

# Design System: Sensorify

## 1. Overview

**Creative North Star: "The Pocket Calibrator"**

Sensorify should feel like a calibrated handheld instrument that happens to
run on a phone. Readings are the interface: large tabular numerals, explicit
units, a thin chart, and quiet hairlines. Every screen answers "what is this
device doing right now, and how do I know?" before it asks for attention.

The system is dense but orderly. It uses one accent at a time, flat tonal
layering instead of cards, and a single superfamily across UI (IBM Plex Sans)
and data (IBM Plex Mono). It explicitly rejects the generic AI dashboard
(identical card grids, gradient text, glass), the cluttered dev tool (walls of
monospace JSON), corporate SaaS sheen, and neon-on-black hacker styling.

**Key Characteristics:**

- Cyan is signal; amber is state; everything else is graphite or paper.
- Numbers are always mono and tabular; units always explicit.
- Rows and hairlines carry structure; cards are the exception, not the layout.
- Flat by default; depth comes from tonal steps, not shadows.
- Mobile-first shell: app bar + bottom tabs, safe-area aware.

## 2. Colors

One signal color carries the entire interface, with a warm state color held
back for charging and warnings.

### Primary

- **Signal Cyan** (oklch(0.53 0.105 214), bright oklch(0.78 0.115 210)): live
  state, active tab, selection, primary actions. In light mode it is dark
  enough for AA text (4.6:1); in dark mode the bright step sits on graphite.

### Secondary

- **Ember Amber** (oklch(0.84 0.16 85)): charging, warnings, and the demo badge
  only. Never a general accent or chartline default.

### Neutral

- **Graphite** (bg oklch(0.16 0.006 250), surface oklch(0.20 0.008 250), line
  oklch(0.255 0.01 250)): dark-theme canvas, elevated modules, hairlines.
- **Cool Paper** (bg oklch(0.968 0.004 230), surface oklch(0.995 0.002 230),
  line oklch(0.885 0.007 230)): light-theme canvas and modules.
- **Ink** (highlighted oklch(0.97/0.20), default oklch(0.92/0.28), muted
  oklch(0.74/0.47)): a four-step text ramp per theme.

### Named Rules

**The One Signal Rule.** Cyan appears on ≤10% of any screen. If a second
element competes for it, the second element is wrong.

**The No Color-Only Data Rule.** Chart series are distinguished by dash
pattern and a direct label as well as hue; status always carries a word or
icon, never color alone.

## 3. Typography

**Display Font:** IBM Plex Mono (with ui-monospace fallback)
**Body Font:** IBM Plex Sans (with system-ui fallback)
**Label/Mono Font:** IBM Plex Mono

**Character:** One superfamily split by job: Sans carries language, Mono
carries measurement. The pairing reads technical and calm without turning
into a terminal.

### Hierarchy

- **Display** (Plex Mono 600, 60px/1, −0.05em / `text-6xl tracking-tighter`): the
  live resultant or level; one per screen.
- **Headline** (Plex Sans 600, 18px / `text-lg`): app bar page titles.
- **Title** (Plex Sans 600, 16px / `text-base`): section headings and data
  values.
- **Body** (Plex Sans 400, 16px/1.5 / `text-base`): rows, prose, descriptions;
  prose is capped at `max-w-prose` (65ch).
- **Label** (Plex Sans 500, 14px / `text-sm`): field labels, group markers,
  captions.
- **Data** (Plex Mono 500, 14px / `text-sm`, tnum): every changing number,
  table header, and unit; tabular numerals are mandatory.

### Named Rules

**The Standard Scale Rule.** Type, spacing, radius, and control sizes come from
the Tailwind and Nuxt UI scales: `text-xs`/`sm`/`base`/`lg`/`xl`/`2xl`/`4xl`/`6xl`,
`rounded-sm`/`md`/`lg`/`xl`, `size-*`, `h-*`, `min-h-*`. Prefer Nuxt UI size
props (`size="sm|md|lg"`) before overriding. Never write custom CSS classes or
arbitrary pixel utilities (`text-[13.5px]`, `rounded-[10px]`,
`tracking-[-0.01em]`). The only allowed arbitrary utilities are the
environment-derived safe-area paddings (`pt-[env(safe-area-inset-top,0px)]`),
the framework's page-transition/motion CSS, `data-[state=…]` variants, and the
theme color tokens (`text-app-ok|warn|danger`).

**The Tabular Rule.** Any value that can change while the user watches is set
in Plex Mono with `font-variant-numeric: tabular-nums`. Never set changing
numbers in the sans.

**The Unit Rule.** A measurement without its unit is a bug. Units sit next to
the value in a muted step, never inferred.

## 4. Elevation

The system is flat. Depth is tonal: the page sits on `bg`, modules and status
strips use `bg-elevated`, pressed/selected states use `bg-accented`. Hairline
borders (`1px` at `--ui-border-muted` / `--ui-border`) separate rows and
regions. There are no decorative drop shadows; the only animation of depth is
the circular theme view-transition, and it is disabled under
`prefers-reduced-motion`.

### Shadow Vocabulary

- **None at rest** (`box-shadow: none`): every card, row, and panel.
- **View-transition only**: the theme circle clip-path animation, not a shadow.

### Named Rules

**The Hairline Rule.** If two regions need separation, use a 1px divider or a
tonal step. Never a shadow, never a thick colored stripe.

## 5. Components

Every interactive element has default, hover, focus-visible, active, and
disabled/loading states where meaningful. Touch targets are 36px minimum for
icon controls and 46–64px for rows and tabs.

### Nuxt UI First

**The Nuxt UI First Rule.** Always reach for a Nuxt UI component before writing
custom markup: `UHeader`, `UPageSection`, `UChart`, `UButton`, `UBadge`,
`UProgress`, `UTabs`, `UNavigationMenu`, `URadioGroup`, `UEmpty`, `UAlert`,
`USkeleton`, `UIcon`, `ULink`. Restyle with the `ui` prop or utility classes
instead of forking the component. Hand-roll only when Nuxt UI has no matching
primitive (meter ticks, signal bars) or when the element is a pure
layout/routing primitive (NuxtLink row wrappers, definition rows). `AppBar`,
`PageSection` and `SensorChart` are thin wrappers over `UHeader`, `UPageSection`
and `UChart`: they only add shell styling, localized labels, and the
legend/readout content.

### Buttons

- **Shape:** 8px radius (`rounded-lg`).
- **Icon button:** 36×36px, hairline border, muted icon; hover fills
  `bg-elevated` and lifts text to default.
- **Primary action:** solid cyan (`bg-primary`) with inverted text; 36–40px
  height, 12px horizontal padding.
- **Focus:** 2px cyan outline with 2px offset, always visible for keyboard.

### Chips

- **Style:** 999px radius, hairline border, 12px medium text (`text-xs`); icon at 12px.
- **State:** online/success uses `--app-ok`; metered/roaming uses `--app-warn`;
  offline/captive/danger uses `--app-danger`. Text always names the state.

### Rows / Data lists

- **Corner Style:** none; rows are full-width.
- **Background:** transparent on the page; hover `bg-elevated`.
- **Border:** 1px hairline between rows, inset by the content padding.
- **Height:** 40px data rows (`min-h-10`); 56px navigable sensor rows (`min-h-14`).
- **Internal Padding:** 16px horizontal; label left, value right in mono.

### Navigation

- **App bar:** 56px, page title 18/600 (`text-lg`), optional 36px back button, theme
  toggle on the right; safe-area top padding.
- **Bottom tabs:** 64px + safe-area bottom; three tabs (Home, Missing,
  Settings); 20px icons (`size-5`); 14px labels (`text-sm`); active state is cyan with a 20×2px
  top marker and `aria-current="page"`.
- **Detail back:** returns to the parent tab (`/` for sensors, battery,
  connection, system; `/settings` for credits and privacy).

### Signature: Instrument chart

- **Shape:** 12px radius panel on `bg-elevated`, hairline border.
- **Plot:** SVG via `UChart` (TanStack Charts), 168px tall; 4 horizontal value
  ticks, 3 time ticks.
- **Series:** colors `--app-chart-1..4` with distinct dash patterns (solid,
  dashed, dotted, dash-dot); legend shows a line sample, axis label, and the
  latest value.
- **Window:** 30s / 2min / 5min segmented control; chart stretches available
  history until the window fills; pause freezes the view without stopping the
  sensor.
- **Accessibility:** `role="img"` with a localized summary; the numeric stats
  table below carries the same information in text.

### Meter ticks

- **Battery:** 22 segmented ticks, 24px tall, 3px gaps; filled ticks cyan,
  empty ticks `bg-accented`; 0%/100% bounds in mono 12px.
- **RAM/storage:** continuous 6px bar with cyan fill and a labelled
  used/total pair above.

## 6. Do's and Don'ts

### Do:

- **Do** set every changing number in IBM Plex Mono with tabular numerals and
  an explicit unit.
- **Do** use cyan for live state, active selection, and primary actions only;
  keep it under ~10% of the screen.
- **Do** structure screens with hairline-separated rows and 16px gutters.
- **Do** make availability explicit: permission denied, sensor absent, and
  waiting-for-data each get their own state with a retry or explanation.
- **Do** start every control from a Nuxt UI component; override its `ui` slots
  to fit this system instead of rebuilding it.
- **Do** build every type size, radius, and control height from the Tailwind
  scale (`text-sm`, `rounded-lg`, `min-h-10`) and use Nuxt UI size props.
- **Do** respect `prefers-reduced-motion`; the theme transition and page
  transitions must degrade to instant.
- **Do** keep all strings in the five locale catalogs and format numbers,
  bytes, and durations through `Intl`.

### Don't:

- **Don't** build generic AI dashboard layouts: no identical card grids, no
  gradient text, no decorative glassmorphism.
- **Don't** ship cluttered dev-tool output: no raw JSON dumps or walls of
  monospace.
- **Don't** use corporate SaaS styling or salesy copy.
- **Don't** use neon-on-black hacker aesthetics.
- **Don't** use colored `border-left`/`border-right` stripes (>1px) as accents.
- **Don't** encode chart series or states by color alone.
- **Don't** put tiny uppercase tracked eyebrows above sections; group labels
  are sentence case, 14px, muted.
- **Don't** use display type in UI labels, buttons, or data.
- **Don't** add decorative motion; motion only conveys state change.
- **Don't** invent status colors outside the semantic tokens.
- **Don't** write custom CSS classes or arbitrary pixel utilities
  (`text-[13.5px]`, `rounded-[10px]`, `tracking-[-0.01em]`); use the scale.
