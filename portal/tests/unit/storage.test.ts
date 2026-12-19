import { describe, it, expect, vi } from 'vitest'
import { createProgressStore, emptyProgress, decodeProgress } from '../../src/progress/storage.ts'

function memory() {
  const data = new Map<string, string>()
  return {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => data.set(k, v),
  }
}

describe('progress v2', () => {
  it('prevents a stale tab from overwriting newer edits even on reset', () => {
    const db = memory()
    const first = createProgressStore('course', () => db),
      second = createProgressStore('course', () => db)
    first.read()
    second.read()
    const edited = { ...emptyProgress(), reflections: { plan: 'Saved in the newer tab' } }
    expect(second.save(edited).status).toBe('saved')
    expect(first.save(emptyProgress()).status).toBe('conflict')
    expect(first.save(emptyProgress(), true).status).toBe('conflict')
    expect(first.read()).toEqual({ status: 'loaded', progress: edited })
    expect(first.save(emptyProgress()).status).toBe('saved')
  })
  it('migrates a previous record without modifying it on read', () => {
    const db = memory(),
      store = createProgressStore('course', () => db)
    const key = 'coding-club:course:progress'
    const raw = JSON.stringify({
      ...emptyProgress(),
      version: 1,
      submittedIds: undefined,
      checklist: { done: true },
    })
    db.setItem(key, raw)
    const loaded = store.read()
    expect(loaded).toEqual({
      status: 'loaded',
      progress: { ...emptyProgress(), checklist: { done: true } },
    })
    expect(db.getItem(key)).toBe(raw)
    if ('progress' in loaded) expect(store.save(loaded.progress).status).toBe('saved')
    expect(JSON.parse(db.getItem(key)!)).toMatchObject({ version: 2, submittedIds: [] })
  })
  it('round trips without sharing keys across courses', () => {
    const db = memory()
    const store = createProgressStore('course-a', () => db)
    expect(store.read()).toEqual({ status: 'empty', progress: emptyProgress() })
    const progress = {
      ...emptyProgress(),
      completedIds: ['activity-one'],
      lastRoute: '/sample/page',
      checklist: { step: true },
      reflections: { step: 'example' },
    }
    expect(store.save(progress)).toEqual({ status: 'saved' })
    expect(createProgressStore('course-a', () => db).read()).toEqual({ status: 'loaded', progress })
    expect(createProgressStore('course-b', () => db).read().status).toBe('empty')
  })
  it.each([
    ['{', 'invalid'],
    ['{"version":1}', 'invalid'],
    ['{"version":99}', 'incompatible'],
  ])('preserves %s', (raw, expected) => {
    const db = { getItem: () => raw, setItem: vi.fn() }
    const store = createProgressStore('course', () => db)
    expect(store.read().status).toBe(expected)
    expect(store.save(emptyProgress()).status).toBe(expected)
    expect(db.setItem).not.toHaveBeenCalled()
  })
  it('returns explicit storage access and quota errors', () => {
    const denied = createProgressStore('course', () => {
      throw new Error('blocked')
    })
    expect(denied.read().status).toBe('unavailable')
    expect(denied.save(emptyProgress()).status).toBe('unavailable')
    const full = createProgressStore('course', () => ({
      getItem: () => null,
      setItem() {
        throw new DOMException('full', 'QuotaExceededError')
      },
    }))
    expect(full.save(emptyProgress()).status).toBe('quota')
  })
  it.each([
    { lastRoute: '//elsewhere' },
    { completedIds: ['a', 'a'] },
    { checklist: { step: 'yes' } },
    { unexpected: 'field' },
  ])('rejects invalid data %o', (change) => {
    const value = { ...emptyProgress(), ...change }
    expect(decodeProgress(JSON.stringify(value)).status).toBe('invalid')
  })
})
