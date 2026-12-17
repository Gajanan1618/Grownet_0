import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { LANGUAGES, translations } from '../src/i18n/translations.js'

describe('Regional Language Support (i18n)', () => {
  it('supports English and 6 Indian regional languages', () => {
    const codes = LANGUAGES.map((l) => l.code)
    assert.deepEqual(codes, ['en', 'hi', 'mr', 'pa', 'gu', 'ta', 'te'])
    for (const code of codes) {
      assert.ok(translations[code], `Missing translations dictionary for ${code}`)
    }
  })

  it('has 100% translation key parity and non-empty strings across all 7 languages', () => {
    const enKeys = Object.keys(translations.en).sort()
    assert.ok(enKeys.length > 100, 'Expected comprehensive translation keys')

    for (const { code } of LANGUAGES) {
      const dict = translations[code]
      const keys = Object.keys(dict).sort()
      const missing = enKeys.filter((k) => !(k in dict))
      const extra = keys.filter((k) => !(k in translations.en))
      const empty = enKeys.filter((k) => typeof dict[k] !== 'string' || dict[k].trim().length === 0)

      assert.deepEqual(missing, [], `Language "${code}" is missing keys: ${missing.join(', ')}`)
      assert.deepEqual(extra, [], `Language "${code}" has unexpected extra keys: ${extra.join(', ')}`)
      assert.deepEqual(empty, [], `Language "${code}" has empty keys: ${empty.join(', ')}`)
    }
  })
})
