import { z } from 'zod/mini'
import { id, distinctIds } from '../shared/id.ts'

export const VERSION = 2
const legacy = z.strictObject({
  version: z.literal(1),
  completedIds: distinctIds,
  lastRoute: z.nullable(
    z.string().check(z.maxLength(512), z.regex(/^\/(?:[a-z0-9-]+(?:\/[a-z0-9-]+)*)?$/)),
  ),
  checklist: z.record(id, z.boolean()),
  reflections: z.record(id, z.string().check(z.maxLength(10000))),
})
export const progressSchema = z.extend(legacy, {
  version: z.literal(VERSION),
  submittedIds: distinctIds,
})
export type Progress = z.infer<typeof progressSchema>
type Issue = 'invalid' | 'incompatible' | 'unavailable'
export type ReadResult = { status: 'empty' | 'loaded'; progress: Progress } | { status: Issue }
export type SaveResult = { status: 'saved' | Issue | 'quota' | 'conflict' }

export function emptyProgress(): Progress {
  return {
    version: VERSION,
    submittedIds: [],
    completedIds: [],
    lastRoute: null,
    checklist: {},
    reflections: {},
  }
}

export function decodeProgress(raw: string): ReadResult {
  let value: unknown
  try {
    value = JSON.parse(raw)
  } catch {
    return { status: 'invalid' }
  }
  const previous = legacy.safeParse(value)
  if (previous.success)
    return { status: 'loaded', progress: { ...previous.data, version: VERSION, submittedIds: [] } }
  if (
    typeof value === 'object' &&
    value !== null &&
    'version' in value &&
    typeof value.version === 'number' &&
    value.version !== 1 &&
    value.version !== VERSION
  )
    return { status: 'incompatible' }
  const parsed = progressSchema.safeParse(value)
  return parsed.success ? { status: 'loaded', progress: parsed.data } : { status: 'invalid' }
}

type StorageProvider = () => Pick<Storage, 'getItem' | 'setItem'>
export function createProgressStore(
  courseId: string,
  provider: StorageProvider = () => window.localStorage,
) {
  const key = 'coding-club:' + id.parse(courseId) + ':progress'
  // Compare the exact value loaded by this tab, including v1 data and a missing key.
  let observed: string | null | undefined
  function read(): ReadResult {
    try {
      const raw = provider().getItem(key)
      observed = raw
      return raw === null ? { status: 'empty', progress: emptyProgress() } : decodeProgress(raw)
    } catch {
      return { status: 'unavailable' }
    }
  }
  function save(progress: Progress, replace = false): SaveResult {
    const parsed = progressSchema.safeParse(progress)
    if (!parsed.success) return { status: 'invalid' }
    try {
      const storage = provider()
      const raw = storage.getItem(key)
      if (observed !== undefined && raw !== observed) return { status: 'conflict' }
      if (!replace && raw !== null) {
        const current = decodeProgress(raw)
        if (!('progress' in current)) return { status: current.status }
      }
      const encoded = JSON.stringify(parsed.data)
      storage.setItem(key, encoded)
      observed = encoded
      return { status: 'saved' }
    } catch (error) {
      return {
        status:
          error instanceof Error && error.name === 'QuotaExceededError' ? 'quota' : 'unavailable',
      }
    }
  }
  return { read, save }
}
