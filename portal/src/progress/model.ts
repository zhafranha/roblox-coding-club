import type { Catalog, Topic, Assignment, Week } from '../content/schema'
import { activityFields } from '../learning/fields'
import type { Activity } from '../learning/activity'
import type { Progress } from './storage'
import { decodeProgress } from './storage'
import { z } from 'zod/mini'

export const weekPath = (id: string) => '/schedule/' + id
export const lessonPath = (topic: Topic) => weekPath(topic.weekId) + '/' + topic.id
export const taskPath = (id: string) => '/assignments/' + id
export const required = (topic: Topic) =>
  topic.requiredActivityIds ?? topic.activities.map((a) => a.id)
export function toggle(ids: string[], id: string, checked: boolean) {
  return checked ? [...new Set([...ids, id])] : ids.filter((value) => value !== id)
}
export function complete(
  progress: Progress,
  activity: Activity,
  source: Activity['completion'],
  checked: boolean,
) {
  if (activity.completion !== source) return progress
  return { ...progress, completedIds: toggle(progress.completedIds, activity.id, checked) }
}

function count(done: number, total: number, started = false) {
  const finished = total > 0 && done === total
  const status = finished
    ? ('Complete' as const)
    : done || started
      ? ('In progress' as const)
      : ('Not started' as const)
  return { done, total, finished, status, percent: total ? Math.floor((done * 100) / total) : 0 }
}

export function summarize({ course, topics, details }: Catalog, data: Progress) {
  const marked = new Set(data.completedIds)
  function topic(t: Topic) {
    const ids = required(t)
    return count(
      ids.filter((id) => marked.has(id)).length,
      ids.length,
      t.activities.some((a) => marked.has(a.id)),
    )
  }
  function assignment(a: Assignment) {
    const checked = a.checklist.filter((c) => data.checklist[c.id]).length
    const submitted = !a.localReview && data.submittedIds.includes(a.id)
    return {
      ...count(
        checked + Number(submitted),
        a.checklist.length + Number(!a.localReview),
        a.reflections.some((q) => data.reflections[q.id]),
      ),
      checked,
      submitted,
    }
  }
  function week(w: Week) {
    const detail = details.find((d) => d.weekId === w.id)
    if (!detail || w.status !== 'released') return count(0, 0)
    const lessons = topics.filter((t) => t.weekId === w.id).map(topic)
    const task = assignment(detail.assignment)
    const units = [...lessons, task]
    return count(
      units.reduce((sum, u) => sum + u.done, 0),
      units.reduce((sum, u) => sum + u.total, 0),
      units.some((u) => u.status === 'In progress'),
    )
  }
  function group(weeks: Week[]) {
    const scores = weeks.map(week)
    const weeksDone = scores.filter((s) => s.finished).length
    const overall = count(
      weeksDone,
      weeks.length,
      scores.some((s) => s.status === 'In progress'),
    )
    const fraction = scores.reduce((acc, s) => acc + (s.total ? s.done / s.total : 0), 0)
    return { ...overall, percent: weeks.length ? Math.floor((100 * fraction) / weeks.length) : 0 }
  }
  const released = course.weeks.filter((w) => w.status === 'released')
  const current = released.at(-1)
  const resume =
    topics.find((t) => lessonPath(t) === data.lastRoute) ??
    topics.find((t) => !topic(t).finished) ??
    topics[0]
  const pending = details.filter((d) => !assignment(d.assignment).finished)
  return {
    topic,
    assignment,
    week,
    group,
    current,
    resume,
    pending,
    released,
    overall: group(course.weeks),
  }
}

export function backup(courseId: string, progress: Progress) {
  return JSON.stringify({ courseId, progress }, null, 2)
}
export function restore(raw: string, catalog: Catalog): Progress | null {
  try {
    const envelope = z
      .strictObject({ courseId: z.literal(catalog.course.id), progress: z.unknown() })
      .parse(JSON.parse(raw))
    const result = decodeProgress(JSON.stringify(envelope.progress))
    if (result.status !== 'loaded') return null
    const p = result.progress
    const tasks = catalog.details.map((d) => d.assignment)
    const activities = catalog.topics.flatMap((t) => t.activities)
    const fieldIds = (type: 'studio' | 'worksheet') =>
      activities.filter((a) => a.type === type).flatMap((a) => activityFields(a).map((f) => f.id))
    const valid = (ids: string[], known: string[]) => ids.every((id) => known.includes(id))
    if (
      !valid(
        p.completedIds,
        catalog.topics.flatMap((t) => t.activities.map((a) => a.id)),
      ) ||
      !valid(
        p.submittedIds,
        tasks.filter((a) => !a.localReview).map((a) => a.id),
      ) ||
      !valid(
        Object.keys(p.checklist),
        tasks.flatMap((a) => a.checklist.map((c) => c.id)).concat(fieldIds('studio')),
      ) ||
      !valid(
        Object.keys(p.reflections),
        tasks.flatMap((a) => a.reflections.map((c) => c.id)).concat(fieldIds('worksheet')),
      ) ||
      (p.lastRoute !== null && !catalog.topics.some((t) => lessonPath(t) === p.lastRoute))
    )
      return null
    return p
  } catch {
    return null
  }
}
