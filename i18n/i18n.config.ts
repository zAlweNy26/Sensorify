const numberFormats = {
  number: {
    style: 'decimal', minimumFractionDigits: 2, maximumFractionDigits: 2,
  },
  compact: {
    style: 'decimal', maximumFractionDigits: 1,
  },
  integer: {
    style: 'decimal', maximumFractionDigits: 0,
  },
} as const

export default defineI18nConfig(() => ({
  legacy: false,
  locale: 'en',
  fallbackLocale: 'en',
  allowComposition: true,
  warnHtmlInMessage: 'off',
  warnHtmlMessage: false,
  numberFormats: {
    de: numberFormats,
    en: numberFormats,
    es: numberFormats,
    fr: numberFormats,
    it: numberFormats,
  },
}))
