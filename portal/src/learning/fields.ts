import type { Activity } from './activity.ts'

export function activityFields(a: Activity) {
  return a.type === 'studio'
    ? (a.config.guide?.checklist ?? [])
    : a.type === 'worksheet'
      ? a.config.fields
      : []
}
