import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const locales = [
  'en-GB',
  'it-IT',
  'fr-FR',
  'es-ES',
  'de-DE',
]

function leafKeys(value: unknown, prefix = ''): string[] {
  if (!value || typeof value !== 'object' || Array.isArray(value))
    return [prefix]

  return Object.entries(value)
    .flatMap(([key, child]) => leafKeys(child, prefix
      ? `${prefix}.${key}`
      : key))
    .sort()
}

describe('locale catalogs', () => {
  it('keep identical leaf keys across all locales', () => {
    const reference = leafKeys(JSON.parse(readFileSync(new URL('../../i18n/locales/en-GB.json', import.meta.url), 'utf8')))

    for (const locale of locales) {
      const catalog = JSON.parse(readFileSync(new URL(`../../i18n/locales/${locale}.json`, import.meta.url), 'utf8'))
      expect(leafKeys(catalog), locale).toEqual(reference)
    }
  })

  it('disclose the Android ads SDK in the privacy policy', () => {
    for (const locale of locales) {
      const { privacy } = JSON.parse(readFileSync(new URL(`../../i18n/locales/${locale}.json`, import.meta.url), 'utf8'))
      expect(privacy.thirdPartiesBody, locale).toContain('Google AdMob')
      expect(privacy.thirdPartiesBody, locale).toContain('policies.google.com/privacy')
      expect(privacy.thirdPartiesBody, locale).toContain('{store}')
      expect(privacy.legalBasesBody, locale).toContain('Google AdMob')
    }
  })
})
