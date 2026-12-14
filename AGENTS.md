# Project Rules

## Code Simplification

Use the `code-simplification` skill when simplifying or refactoring code. Preserve behavior exactly, follow project conventions, keep changes scoped, and verify with lint and tests.

- If a UI object (`:ui` prop value) is used only once, inline it in the component template where it is used instead of declaring a variable or computed.
