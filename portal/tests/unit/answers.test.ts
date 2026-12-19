import { expect, it } from 'vitest'
import { responseField } from '../../src/learning/activity'
import { assignmentSchema } from '../../src/content/schema'
import { collectRelease } from '../../tools/catalog'
import { localizeCatalog } from '../../tools/localize'
import { readFileSync } from 'node:fs'

it('keeps legacy prompts valid and accepts only nonblank optional clues', () => {
  const field = { id: 'old-field', label: 'Why?' }
  expect(responseField.parse(field)).toEqual(field)
  for (const key of ['hint', 'placeholder', 'responseGuidance']) {
    expect(responseField.safeParse({ ...field, [key]: '  ' }).success).toBe(false)
  }
})

it('requires translations for each reflection aid and leaves checklist items strict', async () => {
  const { catalog } = await collectRelease('tests/fixture')
  const dictionary = JSON.parse(readFileSync('tests/fixture/id.json', 'utf8'))
  const task = catalog.details[0]!.assignment
  const aids = { hint: 'Think back', placeholder: 'I tried …', responseGuidance: 'One idea' }
  expect(
    assignmentSchema.safeParse({ ...task, checklist: [{ ...task.checklist[0], ...aids }] }).success,
  ).toBe(false)
  Object.assign(task.reflections[0]!, aids)
  for (const value of Object.values(aids)) {
    expect(() => localizeCatalog(catalog, dictionary)).toThrow(/Missing Indonesian/)
    dictionary[value] = 'Terjemahan'
  }
  expect(localizeCatalog(catalog, dictionary).details[0]!.assignment.reflections[0]).toMatchObject({
    hint: 'Terjemahan',
    placeholder: 'Terjemahan',
    responseGuidance: 'Terjemahan',
  })
})
