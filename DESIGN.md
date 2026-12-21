---
name: Sensorify
description: A precise handheld instrument for the sensors inside your phone.
colors:
  signal-green: "oklch(0.809 0.217 151.2)"
  signal-green-deep: "oklch(0.505 0.14 151)"
  ember-amber: "oklch(0.84 0.16 85)"
  graphite-bg: "oklch(0.16 0.006 155)"
  graphite-surface: "oklch(0.20 0.008 155)"
  graphite-line: "oklch(0.255 0.01 155)"
  ink-bright: "oklch(0.97 0.003 155)"
  ink-muted: "oklch(0.74 0.01 155)"
  paper-bg: "oklch(0.968 0.004 155)"
  paper-surface: "oklch(0.995 0.002 155)"
  paper-line: "oklch(0.885 0.007 155)"
  ink-dark: "oklch(0.2 0.014 157)"
  ink-dark-muted: "oklch(0.47 0.01 155)"
  state-ok: "oklch(0.5 0.12 155)"
  state-warn: "oklch(0.55 0.13 70)"
  state-danger: "oklch(0.52 0.17 25)"
typography:
  display:
    fontFamily: "DSEG7 Classic, Barlow, ui-sans-serif, system-ui, sans-serif"
    fontSize: "60px"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "-0.05em"
  headline:
    fontFamily: "Barlow, ui-sans-serif, system-ui, sans-serif"
    fontSize: "18px"
    fontWeight: 600
    lineHeight: 1.3
  title:
    fontFamily: "Barlow, ui-sans-serif, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 600
    lineHeight: 1.35
  body:
    fontFamily: "Barlow, ui-sans-serif, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Barlow, ui-sans-serif, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 500
    lineHeight: 1.3
  data:
    fontFamily: "DSEG7 Classic, Barlow, ui-sans-serif, system-ui, sans-serif"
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
    size: "44px"
  icon-button-hover:
    backgroundColor: "{colors.paper-surface}"
  segment-active:
    backgroundColor: "{colors.signal-green-deep}"
    textColor: "{colors.paper-surface}"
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
  sensor-row:
    textColor: "{colors.ink-dark}"
    height: "56px"
  nav-bar:
    backgroundColor: "color-mix(in oklab, {colors.paper-surface} 50%, transparent)"
    backdropFilter: "blur(12px)"
    rounded: "999px"
    height: "64px"
  nav-active:
    backgroundColor: "color-mix(in oklch, {colors.signal-green-deep} 10%, transparent)"
    textColor: "{colors.signal-green-deep}"
    rounded: "999px"
    height: "52px"
---

# Design System: Sensorify

## 1. Overview

**Creative North Star: "The Pocket Calibrator"**

Sensorify should feel like a calibrated handheld instrument that happens to
run on a phone. Readings are the interface: large tabular numerals, explicit
units, a thin chart, and quiet hairlines. Every screen answers "what is this
device doing right now, and how do I know?" before it asks for attention.

The system is dense but orderly. It uses one accent at a time, flat tonal
layering instead of cards, Barlow for every word, and a seven-segment face
(DSEG7 Classic) for every number, like the digits on a bench meter. It
explicitly rejects the generic AI dashboard
(identical card grids, gradient text, glass), the cluttered dev tool (walls of
monospace JSON), corporate SaaS sheen, and neon-on-black hacker styling.

**Key Characteristics:**

- Green is signal; amber is state; everything else is graphite or paper.
- Numbers are always seven-segment and fixed-width; units always explicit.
- Rows and hairlines carry structure; cards are the exception, not the layout.
- Flat by default; depth comes from tonal steps, not shadows.
- Adaptive shell: a floating pill tab bar on portrait phones, a left navigation rail on
  landscape and wide layouts; full-bleed across the viewport and safe-area aware.

## 2. Colors

One brand green carries the entire interface, with a warm state color held
back for charging and warnings.

### Primary

- **Signal Green** (bright `#00E673` / oklch(0.809 0.217 151.2); deep
  oklch(0.505 0.14 151)): the original Sensorify green, carried by live state,
  the active tab pill and segment selection, section headings, live readouts, sensor
  icon tiles, progress fills, and primary actions. Light mode uses the deep
  step (the original dark green tuned slightly deeper for AA: 4.98:1 on paper;
  `brand-500`); dark mode uses the bright original green on graphite (11.6:1;
  `brand-400`). Nuxt UI's `primary` maps to exactly these two steps, so every
  accent role uses `primary`, never a hard-coded color.

### Secondary

- **Ember Amber** (oklch(0.84 0.16 85)): charging, warnings, and the demo badge.
  Never a general accent. Amber may also mark a chart series (see Instrument chart).

### Neutral

- **Graphite** (bg oklch(0.16 0.006 155), surface oklch(0.20 0.008 155), line
  oklch(0.255 0.01 155)): dark-theme canvas, elevated modules, hairlines.
- **Cool Paper** (bg oklch(0.968 0.004 155), surface oklch(0.995 0.002 155),
  line oklch(0.885 0.007 155)): light-theme canvas and modules.
- **Ink** (highlighted oklch(0.97/0.20), default oklch(0.92/0.28), muted
  oklch(0.74/0.47)): a four-step text ramp per theme.
- Neutrals are tinted a few points toward the green hue (155) so surfaces sit
  with the brand instead of reading as generic cool gray.

### Named Rules

**The Brand Green Rule.** Green marks what is live, selected, or primary:
section headings, the display readout, the active tab pill and segment, sensor icon
tiles, progress fills, and primary actions. One brand green per theme: deep on
paper, bright original green on graphite. Status amber and danger red stay out
of that lane.

**The No Color-Only Data Rule.** Chart series are distinguished by dash
pattern and a direct label as well as hue; status always carries a word or
icon, never color alone.

## 3. Typography

**Text Font:** Barlow (SIL OFL 1.1, via `@nuxt/fonts` from Google Fonts at 400,
500, 600 and 700, licence in `public/fonts/barlow/`, with system-ui fallback):
headlines, body, labels, buttons (`--font-sans`; headings inherit it from
`body`)
**Number Font:** DSEG7 Classic (SIL OFL, self-hosted in `public/fonts/dseg7/`
with its licence; Barlow fallback): every number (`--font-mono` and
`font-mono`)

**Character:** Two faces, two jobs: Barlow carries every word, DSEG7 draws
every number like an instrument display. Barlow's slightly rounded, narrow
grotesque shapes echo road signs and gauges, so the pairing reads technical and
calm without turning into a terminal.

**Glyph coverage.** DSEG7 has digits but no real alphabet and few symbols, so
its `@font-face` rules carry `unicode-range: U+002D-002E, U+0030-003A, U+00B0`:
only `-` `.` `0-9` `:` and `°` are drawn seven-segment. Every other character in
a number run (letters, units such as `m/s²`, `%`, `/`, the comma decimal
separator, spaces and thousands separators, the `−` minus sign) falls back to
Barlow one character at a time. Barlow ships the Italian accents (à è é ì ò ù),
`°`, `²`, `%`, `µ` and `±`. Never draw or fake missing glyphs.

### Hierarchy

- **Headline** (Barlow 600): the page `h1` and section headings (`h2`, 16px /
  `text-base`). They inherit `--font-sans` from `body`; smaller group labels
  (`h3`) use the same face at label size.
- **Display** (DSEG7 Classic 700, 60px/1, −0.05em / `font-mono text-6xl
  tracking-tighter`): the live resultant, level, or timer readout; one per screen.
  DSEG7 ships only 400 and 700, so 600 renders as 700.
- **Title** (Barlow 600, 16px / `text-base`): data values.
- **Body** (Barlow 400, 16px/1.5 / `text-base`): rows, prose, descriptions;
  prose is capped at `max-w-prose` (65ch).
- **Label** (Barlow 500, 14px / `text-sm`): field labels, group markers,
  captions.
- **Data** (DSEG7 Classic 400, 14px / `font-mono text-sm`, tnum): every changing
  number, table header, and unit; digits are fixed-width, and units fall back to
  Barlow.

### Named Rules

**The Standard Scale Rule.** Type, spacing, radius, and control sizes come from
the Tailwind and Nuxt UI scales: `text-xs`/`sm`/`base`/`lg`/`xl`/`2xl`/`4xl`/`6xl`,
`rounded-sm`/`md`/`lg`/`xl`, `size-*`, `h-*`, `min-h-*`. Prefer Nuxt UI size
props (`size="sm|md|lg"`) before overriding. Never write custom CSS classes or
arbitrary pixel utilities (`text-[13.5px]`, `rounded-[10px]`,
`tracking-[-0.01em]`). Safe-area spacing uses the `tailwindcss-safe-area`
utilities (`pt-safe`, `px-safe`, `top-safe-offset-4`). The only allowed
arbitrary utilities are the framework's page-transition/motion CSS,
`data-[state=…]` variants, and the theme color tokens
(`text-app-ok|warn|danger`).

**The Tabular Rule.** Any value that can change while the user watches is set
in DSEG7 Classic (`font-mono`) with `tabular-nums`. DSEG7
digits are already fixed-width, so readouts never jitter. Never set changing
numbers in Barlow alone.

**The Display Type Rule.** DSEG7 Classic is for numbers only: readouts, tabular
values, and the units beside them (whose letters fall back to Barlow).
Never use it for words, labels, buttons, or headings, even where the font
has a letter shape. Barlow sets all other text.

**The Unit Rule.** A measurement without its unit is a bug. Units sit next to
the value in a muted step, never inferred.

## 4. Elevation

The system is flat and has no card grids. Depth is tonal: the page sits on `bg`,
modules, status strips and the tab bar use `bg-elevated`, pressed/selected states use `bg-accented`. Hairline
borders (`1px` at `--ui-border-muted` / `--ui-border`) separate rows and
regions. There are no decorative drop shadows; the only animation of depth is
the theme cross-fade view-transition, and it is disabled under
`prefers-reduced-motion`.

### Shadow Vocabulary

- **None at rest** (`box-shadow: none`): every row, panel, and the tab bar.
- **View-transition only**: the theme cross-fade, not a shadow.

### Named Rules

**The Hairline Rule.** If two regions need separation, use a 1px divider or a
tonal step. Never a shadow, never a thick colored stripe.

## 5. Components

Every interactive element has default, hover, focus-visible, active, and
disabled/loading states where meaningful. Icon buttons have a 44px touch target on
mobile; rows and tabs are 46–64px.

### Nuxt UI First

**The Nuxt UI First Rule.** Always reach for a Nuxt UI component before writing
custom markup: `UPageSection`, `UChart`, `UButton`, `UBadge`,
`UProgress`, `UTabs`, `UNavigationMenu`, `URadioGroup`, `UEmpty`, `UAlert`,
`USkeleton`, `UIcon`, `ULink`. Restyle with the `ui` prop or utility classes
instead of forking the component. Hand-roll only when Nuxt UI has no matching
primitive (meter ticks, signal bars) or when the element is a pure
layout/routing primitive (NuxtLink row wrappers, definition rows). `PageSection`
and `SensorChart` are thin wrappers over `UPageSection` and `UChart`: they only add shell styling, localized labels, and the
legend/readout content.

### Buttons

- **Shape:** 8px radius (`rounded-lg`).
- **Icon button:** 44×44px (the mobile touch target), hairline border, muted icon; hover fills
  `bg-elevated` and lifts text to default.
- **Primary action:** solid green (`bg-primary`) with inverted text; 36–40px
  height, 12px horizontal padding.
- **Focus:** 2px green outline with 2px offset, always visible for keyboard.

### Chips

- **Style:** 999px radius, hairline border, 12px medium text (`text-xs`); icon at 12px.
- **State:** online/success uses `--app-ok`; metered/roaming uses `--app-warn`;
  offline/captive/danger uses `--app-danger`. Text always names the state.

### Rows / Data lists

- **Corner Style:** none; rows are full-width.
- **Background:** transparent on the page; hover `bg-elevated`, pressed `bg-accented`.
- **Border:** 1px hairline between rows (`divide-muted`); a navigable list also
  has a hairline above and below it.
- **Height:** 40px data rows (`min-h-10`); 56px navigable sensor rows (`min-h-14`).
- **Internal Padding:** 16px horizontal; label left, value right in mono.
- **Sensor rows** (`SensorGrid`): the sensor list is a hairline-separated row
  list, never a grid of bordered tiles. Each row: a 32px green icon tile, the
  title (16px medium) over a one-line muted description (14px, truncated), and
  the unit right-aligned in mono.

### Navigation

- **No app bar:** pages start at the content, below the safe-area top padding. The
  page title is a screen-reader-only `h1`; theme is changed in Settings.
- **Bottom tabs:** a floating pill-shaped bar, shown on portrait phones: 64px tall
  (`h-16`), fully rounded, translucent `bg-elevated/50` with `backdrop-blur-md` (12px)
  and a hairline border, positioned over the page 12px from the sides and 12px
  above the safe-area bottom (`absolute inset-x-safe-offset-3
  bottom-safe-offset-3`). Pages scroll behind it to the screen edge; the default
  layout pads the end of the scroll (`pb-safe-offset-26`, 24px at `md` and in
  landscape) so the last row clears the bar. The blur keeps labels legible over
  content; it is functional, not decorative glass. The bar stays fixed across
  page transitions: `<main>` carries `isolate`, so the transition layers stack
  below it. Three
  tabs (Home, Missing, Settings); 20px icons (`size-5`); 14px labels (`text-sm`).
  The active tab is a green pill inside the bar (`bg-primary/10`, green text,
  inset 6px) with `aria-current="page"`; inactive tabs are dimmed.
- **Side rail:** 112px (`w-28`), `bg-elevated` with a right hairline, shown in
  landscape or at `md` and wider; three 80px items stacked vertically with 20px
  icons, 12px labels, and a green 2×20px inline-start marker on the active item.
- **Adaptive content:** the shell always fills the viewport with `bg-default` and
  never letterboxes. Page content is capped at `max-w-5xl` inside the main area
  and switches to multi-column grids at `md` and wider (Home: status summary +
  sensor list; Sensor/Battery: live readout + stats/specs; Connection/System:
  paired sections; Settings: Display spanning two rows beside Sensors/About).
  Definition rows wrap their value below the label rather than truncating it
  when a column narrows or a translation is long.
- **Detail pages:** keep their parent tab active (`/` for sensors, battery,
  connection, system; `/settings` for privacy); tapping it returns there.

### Signature: Instrument chart

- **Shape:** 12px radius panel on `bg-elevated`, hairline border.
- **Plot:** SVG via `UChart` (TanStack Charts), 168px tall; 4 horizontal value
  ticks, 3 time ticks.
- **Series:** colors `--app-chart-1..4` (green, amber, purple, blue; the only
  place purple and blue appear) with distinct dash patterns (solid,
  dashed, dotted, dash-dot); legend shows a line sample, axis label, and the
  latest value.
- **Window:** 30s / 2min / 5min segmented control; chart stretches available
  history until the window fills; pause freezes the view without stopping the
  sensor.
- **Accessibility:** `role="img"` with a localized summary; the numeric stats
  table below carries the same information in text.

### Meter ticks

- **Battery:** 22 segmented ticks, 24px tall, 3px gaps; filled ticks green,
  empty ticks `bg-accented`; 0%/100% bounds in mono 12px.
- **RAM/storage:** continuous 6px bar with green fill and a labelled
  used/total pair above.

## 6. Do's and Don'ts

### Do:

- **Do** set every changing number in DSEG7 Classic (`font-mono`) with tabular
  numerals and an explicit unit; let characters DSEG7 lacks fall back to
  Barlow.
- **Do** use green for live state, live readouts, section headings, active
  selection, sensor icon tiles, and primary actions; keep amber and danger red
  for state only.
- **Do** keep the deep green step on light surfaces and the bright original
  `#00E673` in dark mode; never set bright green text on light paper.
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
- **Don't** lay out lists of sensors or items as grids of bordered tiles; use
  the hairline row list.
- **Don't** ship cluttered dev-tool output: no raw JSON dumps or walls of
  monospace.
- **Don't** use corporate SaaS styling or salesy copy.
- **Don't** use neon-on-black hacker aesthetics.
- **Don't** use colored `border-left`/`border-right` stripes (>1px) as accents.
- **Don't** encode chart series or states by color alone.
- **Don't** put tiny uppercase tracked eyebrows above sections; group labels
  are sentence case, 14px, muted.
- **Don't** use DSEG7 Classic for words: never in UI labels, buttons, headings,
  or status text, and never widen its `unicode-range` to its crude
  seven-segment letters. Don't add glyphs DSEG7 does not ship.
- **Don't** bring back a third typeface; Barlow and DSEG7 Classic cover
  every role. Don't load Barlow weights the app does not use (it uses 400, 500,
  600 and 700).
- **Don't** add decorative motion; motion only conveys state change.
- **Don't** invent status colors outside the semantic tokens.
- **Don't** write custom CSS classes or arbitrary pixel utilities
  (`text-[13.5px]`, `rounded-[10px]`, `tracking-[-0.01em]`); use the scale.
- **Don't** use the bright `#00E673` as text or a UI fill on light surfaces;
  use the deep primary step there.
