import pkg from './package.json'

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: 'latest',

  devtools: { enabled: true },

  ssr: false,

  app: {
    head: {
      viewport: 'width=device-width, initial-scale=1, viewport-fit=cover',
    },
  },

  vue: {
    compilerOptions: {
      isCustomElement: tag => tag.startsWith('cap-'),
    },
  },

  modules: [
    '@nuxt/eslint',
    '@nuxt/test-utils',
    '@nuxt/ui',
    'nuxt-svgo',
    '@nuxtjs/i18n',
  ],

  css: ['~/assets/main.css'],

  typescript: {
    // Types `.vue` imports for type-aware ESLint. vue-tsc still reads the real components.
    shim: true,
    // Set here, not in tsconfig.json, so the app, server, node and shared tsconfigs all get it.
    tsConfig: {
      compilerOptions: {
        noUncheckedIndexedAccess: true,
      },
    },
  },

  runtimeConfig: {
    public: {
      appVersion: pkg.version,
      // Test ads by default. Only the CI release build sets NUXT_PUBLIC_ADS_TESTING=false
      // and NUXT_PUBLIC_ADMOB_BANNER_ID; ad unit IDs ship in the app, so they are not secrets.
      adsTesting: true,
      admobBannerId: '',
    },
  },

  fonts: {
    families: [
      {
        name: 'IBM Plex Sans',
        provider: 'google',
        weights: [400, 500, 600, 700],
      },
      {
        name: 'IBM Plex Mono',
        provider: 'google',
        weights: [400, 500, 600],
      },
    ],
  },

  eslint: {
    config: {
      standalone: false,
    },
  },

  vite: {
    build: {
      target: 'es2022',
    },
    optimizeDeps: {
      include: [
        '@capacitor-community/admob',
        '@danyalwe/capacitor-sensors',
        '@danyalwe/capacitor-systeminfo',
        '@danyalwe/capacitor-battery',
        '@danyalwe/capacitor-connection',
        '@danyalwe/capacitor-camera',
        '@danyalwe/capacitor-sound',
        '@capacitor/filesystem',
        '@capacitor/geolocation',
        '@capacitor/share',
        '@vue/devtools-core',
        '@vue/devtools-kit',
      ],
    },
  },

  icon: {
    // Icons ship with the app: it has to work offline and never call the Iconify API.
    provider: 'none',
    fallbackToApi: false,
    clientBundle: {
      scan: {
        globInclude: ['app/**/*.{vue,ts}'],
      },
    },
  },

  svgo: {
    autoImportPath: '@/assets/',
  },

  colorMode: {
    storage: 'sessionStorage',
  },

  i18n: {
    experimental: {
      typedPages: true,
      typedOptionsAndMessages: 'default',
    },
    compilation: {
      strictMessage: false,
    },
    locales: [
      {
        code: 'en',
        language: 'en-GB',
        name: 'English',
        file: 'en-GB.json',
        isCatchallLocale: true,
      },
      {
        code: 'it',
        language: 'it-IT',
        name: 'Italiano',
        file: 'it-IT.json',
      },
      {
        code: 'es',
        language: 'es-ES',
        name: 'Español',
        file: 'es-ES.json',
      },
      {
        code: 'fr',
        language: 'fr-FR',
        name: 'Français',
        file: 'fr-FR.json',
      },
      {
        code: 'de',
        language: 'de-DE',
        name: 'Deutsch',
        file: 'de-DE.json',
      },
    ],
    defaultLocale: 'en',
    strategy: 'no_prefix',
    detectBrowserLanguage: false,
  },
})
