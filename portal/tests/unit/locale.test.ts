import { expect, it, vi, afterEach } from 'vitest'
import { preference } from '../../src/i18n/locale'
import { collectRelease } from '../../tools/catalog'
import { localizeCatalog, validateMessages } from '../../tools/localize'
afterEach(() => vi.unstubAllGlobals())
it('selects only supported stored preferences and tolerates blocked storage', () => {
  for (const value of [null, 'fr', 'en', 'id']) {
    vi.stubGlobal('localStorage', { getItem: () => value })
    expect(preference()).toBe(value === 'id' ? 'id' : 'en')
  }
  vi.stubGlobal('localStorage', {
    getItem: () => {
      throw Error('blocked')
    },
  })
  expect(preference()).toBe('en')
})
it('rejects missing messages and changed placeholders', () => {
  expect(() => validateMessages({ a: '{{n}}' }, {})).toThrow()
  expect(() => validateMessages({ a: '{{n}}' }, { a: '{{x}}' })).toThrow()
})
it('requires translated released prose and preserves canonical program data', async () => {
  const { catalog, indonesianCatalog } = await collectRelease('tests/fixture')
  expect(() => localizeCatalog(catalog, {})).toThrow('Missing Indonesian')
  for (const topic of catalog.topics) {
    const localized = indonesianCatalog.topics.find((t) => t.id === topic.id)!
    expect(localized.requiredActivityIds).toEqual(topic.requiredActivityIds)
    topic.activities.forEach((a, i) => {
      const b = localized.activities[i]!
      expect([b.id, b.type, b.completion]).toEqual([a.id, a.type, a.completion])
      for (const key of [
        'source',
        'starter',
        'expected',
        'order',
        'answer',
        'correctIndices',
        'correctIndex',
      ])
        if (key in a.config) expect(Reflect.get(b.config, key)).toEqual(Reflect.get(a.config, key))
    })
  }
})
