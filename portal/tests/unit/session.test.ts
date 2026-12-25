import { expect, it } from 'vitest'
import { collectRelease } from '../../tools/catalog'
import { detailSchema } from '../../src/content/schema'
import { activityStatus } from '../../src/app/activityStatus'
import { backup, restore, summarize } from '../../src/progress/model'
import { emptyProgress } from '../../src/progress/storage'

const { catalog, indonesianCatalog } = await collectRelease('content')
const { weekId, ...detail } = catalog.details.find((d) => d.weekId === 'week-01')!

it('validates preview-only session fields and keeps other weeks optional', () => {
  expect(detail.session?.agenda).toHaveLength(5)
  expect(detail.session?.minutes).toBe(60)
  expect(indonesianCatalog.details.find((d) => d.weekId === weekId)?.session?.title).toBe(
    'Membangun Arena Latihan Pintar',
  )
  expect(detailSchema.safeParse({ ...detail, session: undefined }).success).toBe(true)
  for (const bad of [{ minutes: 0 }, { agenda: [] }, { answerKey: 'private' }]) {
    expect(
      detailSchema.safeParse({ ...detail, session: { ...detail.session, ...bad } }).success,
    ).toBe(false)
  }
})

it('counts draft and checklist starts without changing credits or the v2 backup', () => {
  const data = {
    ...emptyProgress(),
    completedIds: ['w1-game-loop', 'w1-arithmetic'],
    checklist: { 'w1-hello-1': true },
    reflections: { 'w1-plan-1': 'A draft', 'w1-ticket-1': ' ' },
    lastRoute: '/schedule/week-01/w1-games',
  }
  const saved = backup(catalog.course.id, data)
  for (const c of [catalog, indonesianCatalog]) {
    const summary = summarize(c, data)
    const status = c.topics
      .filter((t) => t.weekId === weekId)
      .map((t) => activityStatus(t, summary.topic(t).status, data))
    expect(status.filter((x) => x === 'Complete')).toHaveLength(1)
    expect(status.filter((x) => x === 'In progress')).toHaveLength(3)
    expect(status.filter((x) => x === 'Not started')).toHaveLength(7)
    expect(summary.week(c.course.weeks[0]!)).toMatchObject({ done: 2, total: 23 })
    expect(restore(saved, c)).toEqual(data)
  }
  expect(backup(catalog.course.id, data)).toBe(saved)
})
