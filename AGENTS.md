# Project Rules

## Source of Truth

- Decisions and their status live in `SPEC.md`. Follow every decided item there.
- Do not change an open item in `SPEC.md` without asking the owner first.

## Before You Finish

- Run `bun run lint`, `bun run typecheck` and `bun run test --run`.
- If one fails, say so in your summary with the output. Do not hide it.

## Code Simplification

- Use the `code-simplification` skill when you simplify or refactor code.
- Keep behavior the same, keep changes in scope, and verify with lint and tests.
- If a UI object (`:ui` prop value) is used only once, inline it in the template instead of declaring a variable or computed.

## Conventions

- **Commits:** conventional commits, `type: description`. Types: `feat`, `fix`, `refactor`, `docs`, `test`, `chore`, `perf`, `ci`.
- **File size:** split a file past 400 lines. Checked in review, not by a lint rule.
- **Function size:** keep functions under 50 lines. Checked in review, not by a lint rule.
- **Functions:** extract a function on the rule of three (the third repeat).
- **Naming:** components PascalCase, composables `useX`, other files kebab-case (Nuxt default).
- **Vue:** `<script setup lang="ts">` only. No Options API.
- **Comments:** write only the why, never a comment that repeats the code.
- **Imports:** use aliases (`~/` or `@/`). No `../../` chains.
- **Composables:** only for reactive state or Vue lifecycle hooks.
- **Arguments:** with more than 2 arguments, use one options object.
- **Errors:** typed and explicit. No silent `catch`. Log with context on the server, and show a friendly message in the UI.
- **Failures:** throw inside the logic. Convert to a friendly message only at the edge (API route or UI).
- **i18n:** all UI text goes in translation files from the start.
- **State:** no Pinia. Page data lives in `useX` composables tied to the page's life (load on mount, stop on unmount). App-wide values use `useState` in one composable per feature (today: `usePreferences`). Pinia only if the owner approves it.
- **Tailwind:** class order is enforced by the `eslint-plugin-better-tailwindcss` lint rule, which also checks `:ui` object values, not by Prettier.
- **Lint and format:** ESLint only, with its own formatting rules. No Prettier.
