import eslintConfig from '@antfu/eslint-config'
import tailwind from 'eslint-plugin-better-tailwindcss'

export default eslintConfig({
  stylistic: {
    indent: 2,
    quotes: 'single',
  },
  typescript: {
    tsconfigPath: 'tsconfig.json',
    // No Nuxt tsconfig covers these files, so they get the plain TypeScript rules only.
    ignoresTypeAware: [
      '**/*.md/**',
      'capacitor.config.ts',
      'scripts/**',
      'test/unit/**',
    ],
  },
  vue: true,
  // No `formatters`: they run Prettier. Formatting is ESLint stylistic only.
  jsonc: false,
  yaml: true,
  markdown: true,
  ignores: ['android/', 'ios/', '.github/modernize/'],
  rules: {
    'node/prefer-global/process': 'off',
    'vue/first-attribute-linebreak': 'off',
    'vue/v-on-event-hyphenation': 'off',
    'vue/attribute-hyphenation': 'off',
    'array-bracket-spacing': 'off',
    'unused-imports/no-unused-vars': 'warn',
    'unused-imports/no-unused-imports': 'warn',
    'one-var': 'off',
    'no-console': 'off',
    'jsdoc/check-param-names': 'off',
    'curly': ['warn', 'multi-or-nest'],
    'antfu/if-newline': 'off',
    'antfu/curly': 'off',
    'antfu/consistent-list-newline': 'off',
    'brace-style': 'off',
    'vue/html-closing-bracket-newline': 'off',
    'style/no-tabs': 'warn',
    'ts/no-explicit-any': 'error',
  },
}, {
  // Tailwind class order is a lint rule, not Prettier (owner rule in SPEC.md).
  files: ['**/*.vue', '**/*.ts'],
  plugins: { 'better-tailwindcss': tailwind },
  settings: {
    'better-tailwindcss': {
      entryPoint: 'app/assets/main.css',
      // Also lint the class strings in Nuxt UI `:ui="{ slot: '...' }"` objects.
      selectors: {
        extends: [
          {
            kind: 'attribute',
            name: ':ui',
            match: [
              { type: 'objectValues' },
            ],
          },
        ],
      },
    },
  },
  rules: {
    'better-tailwindcss/enforce-consistent-class-order': 'warn',
    'better-tailwindcss/no-duplicate-classes': 'warn',
    'better-tailwindcss/no-unnecessary-whitespace': 'warn',
  },
})
