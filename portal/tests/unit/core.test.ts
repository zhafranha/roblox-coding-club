import { expect, it } from 'vitest'
import { collectRelease } from '../../tools/catalog'
import { emptyProgress, decodeProgress } from '../../src/progress/storage'
import { summarize, complete, lessonPath, backup, restore } from '../../src/progress/model'
import { assignmentSchema, resourceSchema } from '../../src/content/schema'

const { catalog } = await collectRelease('tests/fixture')
const [first, second] = catalog.topics
const firstWeek = catalog.course.weeks[0]!
const a = catalog.details[0]!.assignment
const base = emptyProgress()
it('derives latest teaching week independent of prior work and falls back from stale lessons', () => {
  const initial = summarize(catalog, base)
  expect(initial.current?.id).toBe('week-02')
  expect(initial.resume).toBe(first)
  expect(initial.pending).toHaveLength(2)
  expect(summarize(catalog, { ...base, lastRoute: lessonPath(second!) }).resume).toBe(second)
  expect(
    summarize(catalog, {
      ...base,
      lastRoute: '/removed',
      completedIds: first!.activities.map((a) => a.id),
    }).resume,
  ).toBe(second)
})
it('excludes upcoming weeks from completion even if every released requirement is met', () => {
  const data = {
    ...base,
    completedIds: catalog.topics.flatMap((t) => t.activities.map((a) => a.id)),
    submittedIds: catalog.details.map((d) => d.assignment.id),
    checklist: Object.fromEntries(
      catalog.details.flatMap((d) => d.assignment.checklist.map((c) => [c.id, true])),
    ),
  }
  const result = summarize(catalog, data)
  expect(result.week(firstWeek).finished).toBe(true)
  expect(result.week(catalog.course.weeks[2]!).finished).toBe(false)
  expect(result.group(catalog.course.weeks.slice(0, 2)).finished).toBe(true)
  expect(result.overall).toMatchObject({ percent: 25, done: 2, total: 8, finished: false })
  expect(result.pending).toHaveLength(0)
  expect(summarize(catalog, { ...data, submittedIds: [] }).week(firstWeek).finished).toBe(false)
})
it('honors required subsets, manual toggles and scoped automatic events', () => {
  const manual = first!.activities[0]!
  const auto = {
    id: 'future',
    completion: 'automatic',
    type: 'prediction',
    config: { source: 'x', expected: 'y' },
  } as const
  expect(complete(base, manual, 'automatic', true)).toBe(base)
  expect(complete(base, auto, 'manual', true)).toBe(base)
  const done = complete(base, manual, 'manual', true)
  expect(complete(done, manual, 'manual', false)).toEqual(base)
  expect(complete(done, auto, 'automatic', true).completedIds).toEqual([manual.id, 'future'])
  const result = summarize(catalog, done)
  expect(result.topic(first!).percent).toBe(50)
  expect(result.topic({ ...first!, requiredActivityIds: [manual.id] }).finished).toBe(true)
  expect(result.week(firstWeek).status).toBe('In progress')
  expect(result.overall.percent).toBe(2)
})
it('migrates v1 and validates typed course backups, including references', () => {
  const legacy = { version: 1, completedIds: [], checklist: {}, reflections: {}, lastRoute: null }
  expect(decodeProgress(JSON.stringify(legacy))).toEqual({ status: 'loaded', progress: base })
  const id = catalog.course.id
  expect(restore(backup(id, base), catalog)).toEqual(base)
  for (const raw of [
    '{',
    backup('other', base),
    ...[
      { completedIds: ['missing'] },
      { submittedIds: ['alpha-reading'] },
      { checklist: { 'alpha-notes': true } },
      { reflections: { unknown: 'text' } },
      { lastRoute: '/schedule/week-08/hidden' },
    ].map((change) => backup(id, { ...base, ...change })),
  ])
    expect(restore(raw, catalog)).toBeNull()
})
it('validates assignment and resource destinations', () => {
  expect(assignmentSchema.safeParse({ ...a, submissionUrl: 'http://example.org' }).success).toBe(
    false,
  )
  expect(assignmentSchema.safeParse({ ...a, checklist: [] }).success).toBe(false)
  const local = catalog.resources.find((r) => r.file)
  expect(resourceSchema.safeParse({ ...local, file: '../sheet.txt' }).success).toBe(false)
  expect(resourceSchema.safeParse({ ...local, url: 'https://example.org' }).success).toBe(false)
})

it('counts local review checks without asking for or crediting a submission', () => {
  const local = assignmentSchema.parse({ ...a, localReview: true, submissionUrl: undefined })
  expect(
    assignmentSchema.safeParse({ ...local, submissionUrl: 'https://example.org' }).success,
  ).toBe(false)
  const old = { ...base, submittedIds: [local.id] }
  const localCatalog = { ...catalog, details: [{ ...catalog.details[0]!, assignment: local }] }
  expect(restore(backup(catalog.course.id, old), localCatalog)).toBeNull()
  expect(summarize(catalog, old).assignment(local)).toMatchObject({
    submitted: false,
    done: 0,
    total: local.checklist.length,
  })
  const checklist = Object.fromEntries(local.checklist.map((c) => [c.id, true]))
  expect(summarize(catalog, { ...base, checklist }).assignment(local)).toMatchObject({
    submitted: false,
    finished: true,
  })
})
