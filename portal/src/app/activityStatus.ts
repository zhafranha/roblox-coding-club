import type { Topic } from '../content/schema'
import type { Completion } from '../design'
import { activityFields } from '../learning/fields'
import type { Progress } from '../progress/storage'

// Drafts count as a start for the list only. Visiting a route earns no credit.
export function activityStatus(topic: Topic, status: Completion, data: Progress): Completion {
  if (status !== 'Not started') return status
  const started = topic.activities.some((a) =>
    activityFields(a).some((f) =>
      a.type === 'studio' ? data.checklist[f.id] : data.reflections[f.id]?.trim(),
    ),
  )
  return started ? 'In progress' : status
}
