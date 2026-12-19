import { expect, it } from 'vitest'
import { activitySchema, type Activity, type Kind } from '../../src/learning/activity'
import { answers, normalize, matches, passed, move, evaluate } from '../../src/learning/rules'
import { backup, restore } from '../../src/progress/model'
import { emptyProgress } from '../../src/progress/storage'
import { collectRelease } from '../../tools/catalog'
const { catalog } = await collectRelease('tests/fixture')
const activities = catalog.topics.flatMap((t) => t.activities)
function example<T extends Activity['type']>(type: T): Kind<T> {
  return activities.find((a) => a.type === type)! as Kind<T>
}
it('hydrates all fixture types with exactly one inline slot per lab topic', () => {
  expect(new Set(activities.map((a) => a.type)).size).toBe(13)
  expect(catalog.topics.filter((t) => t.inline?.length === 1)).toHaveLength(4)
})
it.each([
  ['multiple', { correctIndices: [1, 1] }],
  ['sequencing', { order: [0, 0, 1] }],
  ['simulation', { threshold: 200 }],
  ['challenge', { starter: 'é'.repeat(6500) }],
  [
    'worksheet',
    {
      fields: [
        { id: 'same', label: 'A' },
        { id: 'same', label: 'B' },
      ],
    },
  ],
  ['debugging', { actual: '' }],
  ['boolean', { answer: 'true' }],
] as const)('rejects malformed %s', (type, patch) => {
  const a = example(type)
  expect(activitySchema.safeParse({ ...a, config: { ...a.config, ...patch } }).success).toBe(false)
})
it('separates completion by attempt from accuracy', () => {
  expect(answers(example('boolean'), [0])).toEqual({ correct: false, complete: true })
  expect(answers(example('boolean'), []).complete).toBe(false)
  expect(answers(example('multiple'), [2, 0]).correct).toBe(true)
  expect(answers(example('multiple'), [2]).correct).toBe(false)
  expect(answers(example('quiz'), [1]).correct).toBe(true)
})
it('normalizes only configured whitespace', () => {
  expect(normalize('  a  \r\nb  \n')).toBe('  a\nb')
  expect(normalize(' a \n', 'exact')).toBe(' a \n')
  expect(normalize(' a \n b ', 'tokens')).toBe('a b')
  expect(matches('2 4 6', example('prediction').config)).toBe(false)
})
it('requires completed real output plus configured change and reasoning', () => {
  const a = example('challenge')
  const ok = { status: 'completed', output: '14' } as const
  expect(passed(a, ok, 'print(14)', 'Reason')).toBe(true)
  expect(passed(a, ok, a.config.starter, 'Reason')).toBe(false)
  expect(passed(a, ok, 'print(14)', ' ')).toBe(false)
  expect(
    passed(a, { status: 'stopped', reason: 'timeout', output: '14' }, 'print(14)', 'Reason'),
  ).toBe(false)
})
it('moves without mutating and evaluates bounded steps', () => {
  const a = example('simulation').config
  const order = [1, 2, 3]
  expect(move(order, 0, -1)).toEqual(order)
  expect(move(order, 0, 1)).toEqual([2, 1, 3])
  expect(order[0]).toBe(1)
  expect(evaluate(a, 3, false).met).toBe(false)
  expect(evaluate(a, 3, true).met).toBe(true)
  expect(evaluate(a, 99, false).value).toBe(10)
})
it('restores only known worksheet and Studio field IDs', () => {
  const p = {
    ...emptyProgress(),
    reflections: { 'sheet-field-0': 'plan' },
    checklist: { 'studio-tree': true },
  }
  expect(restore(backup(catalog.course.id, p), catalog)).toEqual(p)
  expect(
    restore(backup(catalog.course.id, { ...p, checklist: { 'sheet-field-0': true } }), catalog),
  ).toBeNull()
})
