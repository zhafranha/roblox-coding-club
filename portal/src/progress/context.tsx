import { createContext, useContext, useCallback, useRef, useState, type ReactNode } from 'react'
import { useCatalog } from '../i18n/catalog'
import { catalog } from 'virtual:club-content'
import { createProgressStore, emptyProgress, type Progress, type SaveResult } from './storage'
import { summarize } from './model'

const store = createProgressStore(catalog.course.id)
type Change = (before: Progress) => Progress
type Snapshot = { data: Progress; issue?: Exclude<SaveResult['status'], 'saved'> }
function initial(): Snapshot {
  const record = store.read()
  return 'progress' in record
    ? { data: record.progress }
    : { data: emptyProgress(), issue: record.status }
}
function useStore() {
  const localized = useCatalog()
  const [snapshot, set] = useState(initial)
  const latest = useRef(snapshot.data)
  const update = useCallback((change: Change, replace = false) => {
    const next = change(latest.current)
    if (next === latest.current) return true
    const result = store.save(next, replace)
    if (replace && result.status !== 'saved') {
      if (result.status === 'conflict') set({ data: latest.current, issue: 'conflict' })
      return false
    }
    latest.current = next
    set({ data: next, issue: result.status === 'saved' ? undefined : result.status })
    return result.status === 'saved'
  }, [])
  return { ...snapshot, update, summary: summarize(localized, snapshot.data) }
}
const Context = createContext<ReturnType<typeof useStore> | null>(null)
export function ProgressProvider({ children }: { children: ReactNode }) {
  const value = useStore()
  return <Context.Provider value={value}>{children}</Context.Provider>
}
export function useProgress() {
  const value = useContext(Context)
  if (!value) throw new Error('Missing progress provider')
  return value
}
