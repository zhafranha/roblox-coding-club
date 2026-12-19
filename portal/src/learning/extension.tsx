import { msg } from '../i18n/locale'
import { lazy, Suspense } from 'react'
import type { Activity } from './activity'
import { complete } from '../progress/model'
import { useProgress } from '../progress/context'
import { Checkbox, Loading } from '../design'
const Interactive = lazy(() => import('./Interactive'))
export function activityLabel(activity: Activity) {
  switch (activity.type) {
    case 'reading':
      return activity.config.title
    case 'studio':
      return activity.config.instructions
    case 'mission':
      return activity.config.objective
    case 'prediction':
      return activity.config.title ?? msg('Predict the output')
    case 'boolean':
      return activity.config.title ?? activity.config.prompt
    case 'sequencing':
    case 'quiz':
    case 'multiple':
      return activity.config.prompt
    default:
      return activity.config.title
  }
}

export function ActivitySlot({ activity }: { activity: Activity }) {
  const { data, update } = useProgress()
  const done = data.completedIds.includes(activity.id)
  function mark(value: boolean) {
    if (activity.completion === 'automatic' && !value) return
    update((p) => complete(p, activity, activity.completion, value))
  }
  if (
    activity.type === 'reading' ||
    activity.type === 'mission' ||
    (activity.type === 'studio' && !activity.config.guide)
  )
    return (
      <Checkbox
        label={activityLabel(activity)}
        checked={done}
        onChange={(e) => mark(e.target.checked)}
      />
    )
  return (
    <Suspense fallback={<Loading label={msg('Loading activity…')} />}>
      <Interactive activity={activity} done={done} mark={mark} />
    </Suspense>
  )
}
