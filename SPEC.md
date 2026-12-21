# SPEC.md: Sensorify (branch `capacitor`)

> Agents: read this file before you change the project. Follow decided items. Do not change an open item without asking the owner.

Status key: **decided** = owner approved. **open** = not approved yet; the pick shown is a default only.

Built topic by topic with the owner on 2026-12-18. Each row shows its own status. Items without an owner answer stay **open**.

---

## Summary

- **Project:** Sensorify, a Nuxt 4 single-page app (`ssr: false`) wrapped in Capacitor 9 for Android and iOS.
- **Repo:** `origin` is `https://github.com/zAlweNy26/Sensorify.git`. Local clone: `/home/dany/Documenti/GitHub/Sensorify`, checked out on branch `capacitor`. `master` is the main branch.
- **Features in code:** device sensors, geolocation, battery, camera, sound, connection, system info, maps (MapLibre), charts, i18n in 5 languages (en, it, es, fr, de).
- **Package manager:** Bun (`bun.lock`). Node 24 is used in CI for the Capacitor CLI.
- **Main risk:** CI runs only on `master`. Work on `capacitor` gets no automatic lint, type, test or build check.

---

## Stack

| Area | Current value | Status |
|---|---|---|
| Framework | Nuxt 4, `ssr: false` (single-page app) | decided (owner, 2026-12-18): keep SPA, no SSR or prerender |
| Target platforms | Android and iOS (both folders committed) | decided (owner, 2026-12-18) |
| UI | `@nuxt/ui`, Tailwind CSS, `tailwindcss-safe-area` | decided (owner, 2026-12-18): `^` ranges. package.json already matches |
| Mobile shell | Capacitor, iOS and Android folders committed | decided (owner, 2026-12-18): keep `^` ranges |
| Language | TypeScript 6. npm has a newer major (7), which the `^6` range does not pick up | decided (owner, 2026-12-18): stay on 6 |
| Runtime | Vue 3 | decided (owner, 2026-12-18): keep `^` range |
| Build for mobile | `nuxt generate` to `.output/public`, then `cap sync` | open |

---

## Libraries

**Source of truth:** `package.json` lists every installed package and its version range. This spec does not copy them. Check `package.json` before you add, remove or change a package.

**Rule (owner, 2026-12-18): always use `^` ranges, never exact pins.**

**Decided library choices (owner, 2026-12-18):**
- Keep `^` ranges for all packages, including Nuxt, Vue, Capacitor, the UI packages and the test tools.
- Stay on TypeScript 6. Moving to 7 is a later, separate change.
- Use the owner's Capacitor plugins from npm. Local `file:` links are gone.
- `@prettier/plugin-xml` is removed (no Prettier).
- `@capacitor-community/admob` `^9.1.0` is added (owner, 2026-12-19). Android only. It bundles Google Mobile Ads and UMP; do not add a second Mobile Ads dependency.
- Ads (owner, 2026-12-19): one AdMob adaptive banner at the top of the home screen, below the status bar. UMP consent runs first; no consent means no ads. Test ads everywhere except the CI release build.

---

## Suggested libraries

No suggested libraries are pending. Any new one stays **open** until the owner approves it, and is not installed before then.

None right now.

---

## Lint and format

**Current state** (`eslint.config.mjs`, checked 2026-12-18): `@antfu/eslint-config` with `stylistic` (2-space indent, single quotes), type-aware TypeScript (`typescript.tsconfigPath`), Vue, Markdown and YAML. JSON with comments is off. The config has no `formatters` option, so nothing runs through Prettier. Ignores: `android/`, `ios/`, `.github/modernize/`. `eslint-plugin-format` was unused and is removed from `devDependencies` (checked 2026-12-18). `eslint-plugin-better-tailwindcss` ^4.12.0 is installed and configured for Tailwind class order (see the settings below). `@nuxt/eslint` is in the dependencies and `nuxt.config.ts` sets `eslint.config.standalone: false`.

**Owner rule:** ESLint only, with ESLint's own formatting (stylistic) rules. No Prettier. The original default was balanced strictness (no type-aware checks, no ban on `any`). **Types were raised to stricter on 2026-12-18**; see Types.

**Overrides in the current config** (these are project choices, not defaults):
- `curly: ['warn', 'multi-or-nest']`
- `unused-imports/*`: warn
- `no-console`: off
- `style/no-tabs`: warn
- `ts/no-explicit-any`: error
- Also off: `array-bracket-spacing`, `one-var`, `brace-style`, `jsdoc/check-param-names`, `antfu/if-newline`, `antfu/curly`, `antfu/consistent-list-newline`, `vue/html-closing-bracket-newline`, `node/prefer-global/process`
- `vue/attribute-hyphenation`, `vue/v-on-event-hyphenation`, `vue/first-attribute-linebreak`: off

| Decision | Options (tradeoff) | Default pick | Status |
|---|---|---|---|
| Base lint config | A. Keep `@antfu/eslint-config` (least churn, already bundles stylistic + Vue + TS). B. Switch to `@nuxt/eslint` `defineConfig` with `typescript-eslint` recommended and `eslint-plugin-vue` (most literal match to the "official Nuxt and Vue rules" rule, bigger change). C. Plain `eslint` recommended plus `@nuxt/eslint` (lightest, least stylistic help). | A (keep `@antfu/eslint-config`) | decided (owner, 2026-12-18) |
| Formatting | A. ESLint stylistic only (matches the owner rule). B. ESLint plus `eslint-plugin-format` for Markdown, XML and other files. C. Prettier (ruled out by the owner). | A (ESLint stylistic only; no Prettier) | decided (owner, 2026-12-18), as part of the Prettier removal |
| Remove `@prettier/plugin-xml` | A. Remove it. B. Keep it for XML files. | A (remove it) | decided (owner, 2026-12-18). Remove the package in a later change. No XML formatting |
| Warnings vs errors | A. Keep current warn levels. B. Promote the `unused-imports` and `curly` rules to error. | A (keep warnings) | decided (owner, 2026-12-18) |
| Lint run in CI | A. `bun run lint` (current). B. `bun run lint` with `--max-warnings 0`. | A (warnings do not fail CI) | decided (owner, 2026-12-18) |


**Tailwind plugin settings (open defaults from the planner; the owner has not approved these yet):**
- Plugin: `eslint-plugin-better-tailwindcss` (decided), with `entryPoint` set to `app/assets/main.css`.
- Class-order rule: on, as a **warning** (open).
- Line-wrapping rule: **off** (open).
- `no-unknown-classes` and `no-conflicting-classes`: **deferred**, not turned on now (open).

---

## Types

- **Config:** `tsconfig.json` only references the files Nuxt generates in `.nuxt/`. The generated `.nuxt/tsconfig.app.json` has `"strict": true`, so strict mode is already on.
- **Applied in the repo (checked 2026-12-18):** `noUncheckedIndexedAccess: true` is set in `nuxt.config.ts` under `typescript.tsConfig`, so all four generated tsconfigs get it. Type-aware lint is on through `typescript.tsconfigPath` in `eslint.config.mjs`. It skips `**/*.md/**`, `capacitor.config.ts`, `scripts/**` and `test/unit/**`. `ts/no-explicit-any` is `error`.
- **Type check:** `nuxt typecheck` (uses `vue-tsc`), run in CI as `bun run typecheck`.
- **Level:** stricter, chosen by the owner on 2026-12-18. This replaces the balanced default for types. Lint base and formatting stay as decided in Lint and format.

| Decision | Options (tradeoff) | Default pick | Status |
|---|---|---|---|
| Strict mode | A. Keep Nuxt's `strict: true` (balanced). B. Add `noUncheckedIndexedAccess` (stricter, more fixes). | B (stricter) | decided (owner, 2026-12-18): add `noUncheckedIndexedAccess` on top of Nuxt's `strict: true`. Done in `nuxt.config.ts` |
| Type-aware lint rules | A. None (balanced). B. Enable type-aware `typescript-eslint` rules (strict). | B (stricter) | decided (owner, 2026-12-18): turn on type-aware `typescript-eslint` rules. Done in `eslint.config.mjs` |
| Ban `any` | A. Warn only, through the default config. B. Error. C. Off. | B (error) | decided (owner, 2026-12-18): `any` becomes an error. Done in `eslint.config.mjs` |
| TypeScript version | A. Stay on TypeScript 6. B. Move to 7.x after checking Nuxt, vue-tsc and @antfu support. C. Pin 6 exactly. | A (stay on 6) | decided (owner, 2026-12-18). Move to 7 in a separate change later |

---

## Tests

- **Runner:** Vitest, two projects defined in `vitest.config.ts`:
  - `unit`: `test/unit/*.{test,spec}.ts`, node environment. Files: `format`, `i18n`, `location`, `settings`, `units`.
  - `nuxt`: `test/nuxt/*.{test,spec}.ts`, Nuxt environment with happy-dom. 14 files, covering navigation, sensor permissions, plugins, device streams, accessibility, and others.
- **Coverage:** v8 provider, on for every test run. Thresholds in `vitest.config.ts` (checked 2026-12-18): **80% lines and 80% branches**.
- **Scripts:** `test` (watch by default), `test:unit`, `test:nuxt`, `test:coverage`. CI runs `bun run test --run`.

| Decision | Options (tradeoff) | Default pick | Status |
|---|---|---|---|
| Coverage gate | A. 80% lines and branches, enforced in `vitest.config.ts` (matches the 80% rule in the user's global ECC instructions). B. 60%, a softer start. C. Report only, no gate. | A (80%) | decided (owner, 2026-12-18). Set in `vitest.config.ts`. Not yet run against current code, so it may fail today |
| Test-first for new work | A. Required for bug fixes and new features. B. Recommended only. | A (required) | decided (owner, 2026-12-18) |
| Test types required | A. Unit and Nuxt component tests (current). B. Add end-to-end tests with Playwright for the critical flows (sensor start, permissions). | A (unit and Nuxt tests now; end-to-end later) | decided (owner, 2026-12-18) |

---

## CI and deploy

**Current workflow:** `.github/workflows/ci.yml`, named "CI".

- **Triggers:** `push` and `pull_request`, **only on `master`**. The `capacitor` branch is not covered.
- **Android job (`android`):** check out `Sensorify` without keeping credentials, set up Bun, Node 24 and Java 21 (with Gradle cache). Run `bun install --frozen-lockfile --ignore-scripts` and `bunx nuxt prepare`, then lint, typecheck, `bun run test --run`, `bun run generate` and `bunx cap sync android`.
  - **Pull request:** stops after the checks. No release build, and no signing secrets.
  - **Push:** signed `assembleRelease` and `bundleRelease`, using the `KEY_BASE64`, `KEY_ALIAS`, `KEY_PASSWORD` and `STORE_PASSWORD` secrets. The keystore is written to `$RUNNER_TEMP` and deleted on exit. Uploads the APK and AAB as an artifact.
- **iOS job (`ios`):** push to `master` only, in parallel with the Android job. Runs on `macos-latest`: generate, `cap sync ios`, then a Release `xcodebuild build` with `CODE_SIGNING_ALLOWED=NO`. Unsigned, so it uses no iOS signing secrets. It keeps an unsigned `Sensorify-unsigned.ipa` as the `sensorify-ios-unsigned` artifact, for sideloading until iOS signing is set up.
- **Plugins:** the workflow no longer checks out `zAlweNy26/capacitor-plugins`. The plugins come from npm.
- **Timeout:** 30 minutes per job. Concurrency: cancel in progress.
- **Action versions (checked 2026-12-18 on GitHub releases):** `actions/checkout` latest v7.0.1 (pinned `@v7`), `oven-sh/setup-bun` latest v2.2.0 (pinned `@v2`), `actions/setup-node` latest v7.2.0 (pinned `@v7`), `actions/setup-java` latest v6.3.0 (pinned `@v6`), `actions/upload-artifact` latest v7.0.2 (pinned `@v7`). All major tags match the latest release. Owner has not approved these yet.

| Decision | Options (tradeoff) | Default pick | Status |
|---|---|---|---|
| Branch coverage | A. Add `capacitor` to the `push` and `pull_request` triggers. B. Keep `master` only and open PRs into `master`. C. Pull requests only, into `master` and `capacitor`. | B (`master` only) | decided (owner, 2026-12-18). Work on `capacitor` gets no CI until it is merged into `master` or a PR opens into `master` |
| Unsigned build on PR | A. Keep (current). B. Remove for speed. | B (remove the unsigned PR build) | decided (owner, 2026-12-18). Done: the step is gone from the workflow (checked 2026-12-18). Release problems now show up only on master pushes |
| Deploy target | A. Artifact only (current). B. Upload to Play Console or TestFlight from CI. | A (artifact only) | decided (owner, 2026-12-18) |
| iOS build in CI | A. None; build by hand on a Mac. B. macOS job on every pull request. C. macOS job on pushes to `master` only, after the Android checks pass. | C (iOS build on `master` pushes only) | decided (owner, 2026-12-18). Done: `ios` job added, runs on `master` pushes only (checked 2026-12-18) |
| Local plugin folder | A. Keep the `file:../capacitor-plugins` dependency and the CI checkout (the state before 2026-12-18). B. Publish the plugins to npm and use versioned ranges (removes the sibling folder). | B (npm) | decided (owner, 2026-12-18). Done in `package.json`, and the CI checkout is removed (checked 2026-12-18) |

---

## Conventions

From the project's `AGENTS.md` and the existing code:

- **Refactoring:** use the `code-simplification` skill. Keep behavior the same, keep changes in scope, and verify with lint and tests.
- **UI objects:** if a `:ui` prop object is used only once, inline it in the template instead of making a variable or computed.
- **Folders:** `app/` for components and pages, `assets/` for CSS and SVG (`@/assets/`), `i18n/` for translation files (`en-GB.json`, `it-IT.json`, `es-ES.json`, `fr-FR.json`, `de-DE.json`), `test/unit` and `test/nuxt` for tests, `scripts/` for Bun scripts, `docs/` for notes.
- **Icons:** ship with the app. `provider: 'none'` in `nuxt.config.ts`. The app must work offline and never call the Iconify API.
- **i18n:** `en` is the catch-all locale and the default. No locale prefix in URLs (`strategy: 'no_prefix'`).
- **Commits:** conventional commits (`feat`, `fix`, `refactor`, `docs`, `test`, `chore`, `perf`, `ci`). This comes from the user's global ECC rules and is also written in the project's `AGENTS.md`.

| Decision | Options (tradeoff) | Default pick | Status |
|---|---|---|---|
| File size | A. 200 to 400 lines typical, 800 max (ECC rule). B. No limit. | A (review guide) | decided (owner, 2026-12-18). Checked in review, not by a lint rule |
| Function size | A. Under 50 lines (ECC rule). B. No limit. | A (review guide) | decided (owner, 2026-12-18). Checked in review, not by a lint rule |
| Commit format | A. Conventional commits. B. Free text. | A (conventional commits) | decided (owner, 2026-12-18) |
| Write these rules into `AGENTS.md` or a new contributing doc | A. Add to `AGENTS.md`. B. Keep in this spec only. | A (add to `AGENTS.md`) | decided (owner, 2026-12-18). Done 2026-12-18 at the owner's request (Spec Scout edited `AGENTS.md` for this one change) |

### Owner answers (2026-12-18), recorded as written

| Topic | Answer (as written) | Status |
|---|---|---|
| Naming | components PascalCase, composables useX, other files kebab-case (Nuxt default) | decided (owner, 2026-12-18) |
| Vue syntax | `<script setup lang="ts">` only, no Options API | decided (owner, 2026-12-18) |
| Folders | by type (components/, composables/, types/ at the top) | decided (owner, 2026-12-18). Differs from the repo, see open differences |
| Comments | only the why, no comments that repeat the code | decided (owner, 2026-12-18) |
| Tests | separate tests/ folder mirroring src/ | decided (owner, 2026-12-18). Differs from the repo, see open differences |
| Imports | aliases (~/ or @/), no ../../ chains | decided (owner, 2026-12-18) |
| Errors | typed and explicit, no silent catch, log with context on the server, friendly message in the UI | decided (owner, 2026-12-18) |
| File size | split past 400 lines | decided (owner, 2026-12-18). Matches AGENTS.md (aligned 2026-12-18) |
| Commits | conventional commits (type: description) | decided (owner, 2026-12-18) |
| Tailwind | class order enforced by a lint rule, not Prettier. The sort rule comes from `eslint-plugin-better-tailwindcss` (community plugin; it also checks `:ui` object values) | decided (owner, 2026-12-18). Installed and configured (checked 2026-12-18); see Lint and format |
| i18n | from the start, all UI text in translation files; the library is not chosen yet, so add it as an open item | decided (owner, 2026-12-18) for the approach. Library: open, see differences |
| State | Small `useState`-based composable for the 5 preferences. No global store | decided (owner, 2026-12-18): no Pinia. Page data lives in `useX` composables tied to the page's life (load on mount, stop on unmount). App-wide values use `useState` in one composable per feature (today: `usePreferences`). Written in `AGENTS.md` |
| Functions | extract on the rule of three | decided (owner, 2026-12-18) |
| Composables | only for reactive state or Vue lifecycle hooks | decided (owner, 2026-12-18) |
| Arguments | more than 2 arguments: one options object | decided (owner, 2026-12-18) |
| Failures | throw inside the logic, convert to a friendly message only at the edge (API route or UI) | decided (owner, 2026-12-18) |

### Open differences (for the owner to decide)

Compared with the project's `AGENTS.md` Conventions section and the current repo layout. `AGENTS.md` was aligned with the decided items on 2026-12-18. Open items are not written there.

| # | Item | Owner's answer | Current state | Default pick (open) |
|---|---|---|---|---|
| 1 | File size | split past 400 lines | `AGENTS.md` now says: split past 400 lines (800 max dropped on 2026-12-18) | decided (owner, 2026-12-18): option b, `--ui-radius: 0.375rem`. md is 9px, 1px off DESIGN.md, accepted by the owner |
| 2 | Function size | rule of three, no line limit | `AGENTS.md`: under 50 lines | Keep the 50-line review guide |
| 3 | Folder root | components/, composables/, types/ at the top | Repo uses `app/components`, `app/composables`, `app/types` (Nuxt 4 default `app/` source folder) | decided (owner, 2026-12-18): keep the palette and amend `DESIGN.md` to allow amber, purple and blue for chart series. File to amend: `DESIGN.md` |
| 4 | Test folder | separate `tests/` mirroring `src/` | Repo uses `test/unit` and `test/nuxt` | Keep `test/`; rename only if the owner wants the exact name |
| 5 | i18n library | not chosen yet | `@nuxtjs/i18n` is already in `package.json` and configured with 5 locales | Use `@nuxtjs/i18n` (already in use) |
| 6 | State library | No Pinia (owner, 2026-12-18) | Not installed; state in composables and `useState` | Decided (owner, 2026-12-18). Nothing to install |
| 7 | Tailwind lint plugin | `eslint-plugin-better-tailwindcss` (chosen 2026-12-18, replaces `eslint-plugin-tailwindcss`) | Installed in `package.json` (^4.12.0) and configured in `eslint.config.mjs` (checked 2026-12-18) | decided (owner, 2026-12-18): keep 44px and amend `DESIGN.md` to say the icon-button touch target is 44px on mobile. File to amend: `DESIGN.md` |

---

## Security basics

- **No secrets in the repo.** `.npmrc` holds only `shamefully-hoist` and `strict-peer-dependencies`. Signing keys and passwords live only in GitHub Actions secrets.
- **Keystore:** the CI job writes the keystore to `$RUNNER_TEMP` and deletes it on exit. Keep it that way.
- **Runtime config:** only `appVersion` is public. Do not add secrets to `runtimeConfig.public`.
- **Input validation:** validate all data from sensors, the device, and any user input at the boundary, using a schema. Do not trust external data.
- **Dependencies:** install with the frozen lockfile in CI (`--frozen-lockfile`). Do not use `--ignore-scripts` for local installs unless you know why.
- **Error messages:** show user-friendly text in the UI. Log the detail on the side that owns the log, and do not show stack traces or paths to users.
- **Permissions:** request sensor and location permissions at the point of use, and handle a denial without crashing (there is a test for this: `sensor-permissions.test.ts`).

| Decision | Options (tradeoff) | Default pick | Status |
|---|---|---|---|
| Dependency audit in CI | A. Add `bun audit` or GitHub Dependabot (low effort, may flag noise). B. None. | B (none for now) | decided (owner, 2026-12-18). Revisit later |
| Secret scanning | A. GitHub secret scanning on (free for public repos, check plan). B. None. | B (none for now) | decided (owner, 2026-12-18). Revisit later |

---

## Design fixes (owner approved, 2026-12-18)

Source: the Nuxt UI drift audit, `/home/dany/OpenBot/Shared/sensorify-nuxt-ui-audit.md` (read only, 2026-12-18). The owner approved all 11 findings and their fixes as written in the audit. Approval does not mean applied: no fix is in the repo yet. Each item is done only when the repo shows the change.

**Figma:** items 1, 4, 5 and 11 are confirmed in the official Nuxt UI v4 kit (Nuxt defaults, not Sensorify's own tokens). Items 2, 3, 6, 7, 9 and 10 cannot be checked in Figma (code-only or not in the kit).

**Decided by the owner (2026-12-18):** items 1 (option b), 3, 7, 9 and 10 as set out in the table. **Still open:** item 8's per-role radii (owner to decide). Spec Builder applies items 1, 3, 7, 8 and 9 next; none is applied in the repo yet.

| # | Finding | Where (repo, checked 2026-12-18) | Smallest fix (audit text) | Figma | Status |
|---|---|---|---|---|---|
| 1 | High: corner radius about 1.7x DESIGN.md | `app/assets/main.css:49` (`--ui-radius: 0.625rem`) | (a) Exact match: in `@theme static` add `--radius-sm: 6px; --radius-md: 8px; --radius-lg: 12px;`. (b) Shorter: `--ui-radius: 0.375rem` (md is then 9px, 1px off the spec) | Confirmed | decided (owner, 2026-12-18): option b, `--ui-radius: 0.375rem`. md is 9px, 1px off DESIGN.md, accepted by the owner |
| 2 | High: `landscape:` variant does nothing | `app/components/SideNav.vue:14`, `app/components/BottomTabs.vue:24`, `app/app.vue:48`, `app/app.vue:53` | Add to `app/assets/main.css`: `@custom-variant landscape { @media (orientation: landscape) { @slot; } }`. Not verified by a build; confirm on a landscape device or emulator | Not checkable | decided (owner, 2026-12-18) |
| 3 | Medium: chart palette conflicts with DESIGN.md | `app/components/SensorChart.vue:18`, `app/assets/main.css:52-55` | Map series to neutral or green tones, or keep the palette and amend DESIGN.md | Not in kit | decided (owner, 2026-12-18): keep the palette and amend `DESIGN.md` to allow amber, purple and blue for chart series. File to amend: `DESIGN.md` |
| 4 | Medium: `PageSection` used outside its purpose | `app/components/PageSection.vue:11-27` | Replace with a plain `<section>` and `<h2>` carrying the same classes. The rendered output stays the same | Confirmed | decided (owner, 2026-12-18) |
| 5 | Low: raw anchors where `ULink` exists | `app/components/LocationMap.vue:162, 169, 176`; `app/pages/privacy.vue:106`; `app/pages/settings.vue:160`. Keep raw: `app/app.vue:36` (skip link) | Swap to `<ULink>`, keeping `href`, `target`, and `rel` | Confirmed | decided (owner, 2026-12-18) |
| 6 | Low: arbitrary variant not in the allowed list | `app/components/BottomTabs.vue:18` (`[&>div]:w-full`) | Test removing `[&>div]:w-full`, or move the rule to a named slot class if the child width is needed | Not in kit | decided (owner, 2026-12-18) |
| 7 | Low: icon-button 44px, DESIGN.md says 36px | `app/components/ShareButton.vue:64`, `app/components/SensorDetail.vue:279` (`size-11`) | Keep 44px and amend DESIGN.md to say so, or change the code to 36px | Not measured | decided (owner, 2026-12-18): keep 44px and amend `DESIGN.md` to say the icon-button touch target is 44px on mobile. File to amend: `DESIGN.md` |
| 8 | Low: radius mixing for the same role | `rounded-lg`: `app/pages/index.vue:188`, `app/components/LocationMap.vue:130`, `app/components/SensorGrid.vue:64`. `rounded-xl`: `app/pages/battery.vue:176`, `app/components/SensorChart.vue:174`, `app/components/SettingTabs.vue:29`, `app/components/SideNav.vue:23` | Pick one radius per role in DESIGN.md, then align. Depends on item 1 | Depends on 1 | radius choice decided (item 1). Per-role radii: open, owner to decide |
| 9 | Low: no-op border class | `app/components/StatusTile.vue:17` (`border-muted`, no width) | Add `border` or remove `border-muted` | Not in kit | decided (owner, 2026-12-18): remove `border-muted` (no visible change) |
| 10 | Nit: redundant responsive classes | `app/components/StatePanel.vue:30` | Keep `px-6 py-10` only. Visible change: the owner accepted an 8px panel padding change on the GPS and Sound state panels | Not in kit | decided (owner, 2026-12-18): accepted 8px panel padding change (owner, 2026-12-18) |
| 11 | Informational: raw `<table>` | `app/components/SensorDetail.vue:301` (stats table) | Keep the raw table. Not a drift | Confirmed | decided (owner, 2026-12-18) |

**Notes:**
- Item 1: the kit's default base is 4px. DESIGN.md's 6/8/12 is not a kit value, so option (a) is the only exact match to DESIGN.md. The owner chose option (b) and accepts the 1px difference on md.
- Item 2 is not verified by a build. The owner should confirm on a landscape device or emulator.
- The audit's line numbers for item 5 were off by two in three places. The repo numbers above were checked, not copied.

---

## Home screen widgets (Android)

Owner approved on 2026-12-21. Widgets stay cheap on battery: no widget keeps a sensor, GPS, microphone or camera running.

| Widget | Size | Shows | Refresh | Status |
|---|---|---|---|---|
| Storage and RAM | 3x2 or larger | Storage % used and RAM % used, each with a radial gauge | every 30 min, native APIs only | decided (owner, 2026-12-21). Battery removed by owner request, 2026-12-21 |
| Steps today | 3x2 or larger | Steps since the first reading of the day, radial gauge toward a 10,000-step goal. A screen reader hears the count and the goal ("Steps today: 4200 of 10,000") | every 30 min, one short step-counter read | decided (owner, 2026-12-21). Shows `--` until the owner grants activity recognition in the app. No goal text line, by owner request, 2026-12-21 |
| Network | 2x2 or larger | Link speed in Mbps inside a radial gauge of the signal level, with signal bars beside the connection label, for Wi-Fi or mobile data. A screen reader hears the speed with its kind ("Wi-Fi speed" or "Estimated mobile data speed") | every 30 min and when the network changes, one read of the active connection | decided (owner, 2026-12-21). Refresh on network change by owner request, 2026-12-21 |
| Compass shortcut | 1x1 | Opens `/sensor/absoluteOrientation` | none | decided (owner, 2026-12-21). 1x1 by owner request, 2026-12-21 |
| Level shortcut | 1x1 | Opens `/sensor/accelerometer` | none | decided (owner, 2026-12-21). 1x1 by owner request, 2026-12-21 |

- **Numbers:** drawn in DSEG7 Classic Bold, the only font for numbers. The font has no `%`, so the percent sign uses the system font. Words use the system font (Barlow is not bundled yet). The app draws each value into its ring picture, because launchers ignore a bundled font in widget text; the digits grow with the ring on a larger widget.
- **Gauges:** a ring open at the bottom (270 degrees) around each value, filled from 0 to 100. Unknown values show `--` and an empty ring.
- **Sizes:** minimum 180 x 110dp for the steps and the storage and RAM widgets, so 3x2 fits on every launcher; minimum 110 x 110dp for the network widget, so 2x2 fits. Android 12 and later start steps and storage and RAM at 3x2 cells and network at 2x2. Steps moved from 2x2 to 3x2 by owner request for larger text, 2026-12-21; network went to 3x2 the same day and back to 2x2 by owner request, 2026-12-21. Every network hint fits on one line at 2x2; the details and Android 8 hints were shortened by owner request, 2026-12-21. No widget text is smaller than 9sp at font scale 1.0.
- **Steps after a reboot, a new day or a counter drop:** the count restarts from 0 after a reboot, on a new day, or when the counter drops below the stored baseline. A reboot is detected when the estimated boot time moves by more than 5 seconds, so a clock change larger than 5 seconds also restarts the count. Decided (owner, 2026-12-21).
- **Steps, unknown values:** `--` with a short hint: no step counter ("No step counter."), no permission or sensor registration failed ("Allow activity access."), and no reading within 3 s ("No reading yet.").
- **Network, what it shows:** the connection type on top: "Wi-Fi", "Mobile" for mobile data (owner decision, 2026-12-21), or "Network" for others. On Wi-Fi, the link speed the phone reports and the signal from RSSI in 5 levels. On mobile data, the speed Android estimates for the link, and the signal level Android reports (0 to 4). Other networks (VPN, Ethernet) show the speed Android estimates and an empty ring. The level also shows as 4 signal bars beside the connection label, and a screen reader says it as a word.
- **Network, refresh:** read once on each widget update. Updates also come when Wi-Fi connects or mobile data becomes the network in use: Android holds this watch (a PendingIntent), so no app code stays running between updates. Losing every connection waits for the next 30 min update.
- **Network, permissions:** only install-time permissions (network state and Wi-Fi state), so there is no prompt. The widget does not need location permission. The app still requests it for other features.
- **Network, unknown values:** `--` with a short hint. No connection shows "Not connected"; a read Android refuses shows "No details." Before Android 9, the mobile signal value is `--` with the hint "Android 9+ only.", because Android 8 has no API for it. While a hint shows, the bars, the connection label and the unit are hidden so the ring keeps its size. A missing speed or signal shows `--` without a hint.
- **Previews:** the widget picker shows a live preview on Android 12 and later (a copy of the widget layout with sample values), and a picture of the same layout on Android 8 to 11.
- **Platform:** Android only. iOS widgets need a separate Xcode extension and are not planned yet.
- **Taps:** the network widget opens `/connection`, the storage and RAM widget opens `/system`, the compass and level shortcuts open their sensor pages, and the steps widget opens the app. Decided (owner, 2026-12-21).
- **Deep links:** widget taps use the `it.alwe.sensorify` scheme. The app accepts only the two sensor routes above plus `/connection` and `/system`, matched exactly.

---

## Open questions

Decided topics so far (2026-12-18): rendering (SPA), target platforms (Android and iOS), local plugins (publish to npm), lint base (keep `@antfu/eslint-config`), formatting (ESLint only, remove `@prettier/plugin-xml`), warnings (non-blocking), types (stricter), TypeScript version (stay on 6), coverage (80%), test-first (required), e2e tests (later), CI branches (`master` only), deploy (artifact only), iOS CI (on `master` pushes), unsigned PR build (remove), file and function size (review guide), commits (conventional, in AGENTS.md), security tools (none for now).

Confirmed by the owner on 2026-12-18: all decided items above.

Still open:

1. **Done since the last review (checked against `package.json`, the config files and the CI workflow on 2026-12-18):** exact pins switched to `^` ranges; `@prettier/plugin-xml` removed; battery, camera and sound from npm ranges; `AGENTS.md` Conventions aligned with the decided items; `noUncheckedIndexedAccess` set; type-aware lint on; `any` is an error; 80% coverage thresholds set; CI: unsigned PR build removed, iOS job added on `master` pushes, `capacitor-plugins` checkout removed.
2. **Done since the last review:** `eslint-plugin-better-tailwindcss` ^4.12.0 installed and configured; `eslint-plugin-format` removed from `package.json` (checked 2026-12-18). Its rules stay open defaults, see the Lint and format section.
3. **Coverage on current code:** the 80% gate may fail today. Not run yet; check with `bun run test:coverage` before relying on it.
4. **Stricter types on current code:** `noUncheckedIndexedAccess` and the error on `any` may flag existing code. Not run yet; check with `bun run typecheck` and `bun run lint`.
5. **Conventions differences:** six items differ from `AGENTS.md` or the repo layout (file size, function size, folder root, test folder, i18n library). See Conventions, Open differences.
