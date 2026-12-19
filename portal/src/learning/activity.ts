import { z } from 'zod'
import { id } from '../shared/id.ts'
const label = z.string().trim().min(1)
const lines = z.array(label).min(1)
const field = z.strictObject({ id, label })
export const responseField = field.extend({
  hint: label.optional(),
  placeholder: label.optional(),
  responseGuidance: label.optional(),
})
export type ResponseField = z.infer<typeof responseField>
const fields = z
  .array(responseField)
  .min(1)
  .refine((xs) => new Set(xs.map((x) => x.id)).size === xs.length, 'Repeated field ID')
const source = z
  .string()
  .refine(
    (s) =>
      s.length <= 12288 &&
      !/[\0\uD800-\uDFFF]/u.test(s) &&
      new TextEncoder().encode(s).length <= 12288,
    'Invalid or oversized source',
  )
const manual = { id, completion: z.literal('manual') }
const automatic = { id, completion: z.literal('automatic') }
const explain = { explanation: label, hint: label.optional() }
const feedback = {
  ...explain,
  incorrect: label,
  require: z.enum(['correct', 'attempt']).optional(),
}
const distinct = z
  .array(label)
  .min(2)
  .refine((xs) => new Set(xs).size === xs.length, 'Choices must be distinct')
const match = {
  expected: z.string().refine((s) => new TextEncoder().encode(s).length <= 4096),
  whitespace: z.enum(['exact', 'lines', 'tokens']).optional(),
}
const prompt = { title: label, instructions: label, starter: source }
const challenge = {
  ...prompt,
  ...match,
  ...explain,
  behavior: label,
  requireChange: z.boolean().optional(),
  reasoning: label.optional(),
}
const guide = z.strictObject({
  objective: label,
  objects: lines,
  steps: lines,
  hierarchy: label,
  code: source,
  codeFrom: z.optional(id),
  expected: label,
  testing: lines,
  mistakes: lines,
  checklist: z
    .array(field)
    .min(1)
    .refine((xs) => new Set(xs.map((x) => x.id)).size === xs.length, 'Repeated field ID'),
})
const clue = { hint: label, incorrect: label }
const guided = z
  .strictObject({
    title: label,
    instructions: label,
    pairs: z
      .array(z.strictObject({ id, code: label, description: label, incorrect: label }))
      .min(2),
    questions: z
      .array(
        z.strictObject({
          prompt: label,
          options: distinct,
          correctIndex: z.int().nonnegative(),
          ...clue,
        }),
      )
      .min(1),
    template: source,
    blanks: z.array(z.strictObject({ answer: label, ...clue })).min(1),
    wordBank: distinct,
    completedCode: source,
  })
  .superRefine((c, ctx) => {
    const error = (message: string) => ctx.addIssue({ code: 'custom', message })
    for (const field of ['id', 'code', 'description'] as const)
      if (new Set(c.pairs.map((p) => p[field])).size !== c.pairs.length)
        error('Duplicate match ' + field)
    if (c.questions.some((q) => q.correctIndex >= q.options.length)) error('Unknown code option')
    if (c.blanks.some((b) => !c.wordBank.includes(b.answer))) error('Missing word bank entry')
    let index = 0
    const code = c.template.replace(/\[BLANK_(\d+)\]/g, (_, n) => {
      if (n !== String(index + 1)) error('Number blanks in order')
      return c.blanks[index++]?.answer ?? ''
    })
    if (index !== c.blanks.length || code.includes('[BLANK_') || code !== c.completedCode)
      error('Template must reconstruct the completed code')
  })
const integer = z.int().min(-1000).max(1000)
export const activitySchema = z.discriminatedUnion('type', [
  z.strictObject({ ...automatic, type: z.literal('guided'), config: guided }),
  z.strictObject({
    ...manual,
    type: z.literal('reading'),
    config: z.strictObject({ title: label }),
  }),
  z.strictObject({
    ...manual,
    type: z.literal('studio'),
    config: z.strictObject({ instructions: label, guide: guide.optional() }),
  }),
  z.strictObject({
    ...manual,
    type: z.literal('mission'),
    config: z.strictObject({ objective: label }),
  }),
  z.strictObject({
    ...manual,
    type: z.literal('worksheet'),
    config: z.strictObject({
      title: label,
      fields,
      label: label.optional(),
      requireAll: z.boolean().optional(),
    }),
  }),
  z.strictObject({ ...manual, type: z.literal('playground'), config: z.strictObject(prompt) }),
  z.strictObject({ ...automatic, type: z.literal('challenge'), config: z.strictObject(challenge) }),
  z.strictObject({
    ...automatic,
    type: z.literal('debugging'),
    config: z.strictObject({ ...challenge, actual: label }),
  }),
  z.strictObject({
    ...automatic,
    type: z.literal('simulation'),
    config: z
      .strictObject({
        title: label,
        instructions: label,
        variable: id,
        start: integer,
        delta: integer.refine((n) => n !== 0),
        threshold: integer,
        iterations: z.int().min(2).max(20),
        flag: label,
        goal: z.enum(['unlock', 'finish']),
        ...explain,
      })
      .refine(
        (c) => c.goal === 'finish' || c.start + Math.max(0, c.delta) * c.iterations >= c.threshold,
        'Goal is unreachable',
      ),
  }),
  z.strictObject({
    ...automatic,
    type: z.literal('prediction'),
    config: z.strictObject({
      title: label.optional(),
      placeholder: label.optional(),
      source,
      ...match,
      explanation: label.optional(),
      hint: label.optional(),
    }),
  }),
  z.strictObject({
    ...automatic,
    type: z.literal('sequencing'),
    config: z
      .strictObject({
        prompt: label,
        steps: distinct,
        order: z.array(z.int().nonnegative()),
        ...explain,
      })
      .refine(
        (c) =>
          c.order.length === c.steps.length &&
          new Set(c.order).size === c.steps.length &&
          c.order.every((i) => i < c.steps.length),
        'Use every step index once',
      ),
  }),
  z.strictObject({
    ...automatic,
    type: z.literal('quiz'),
    config: z
      .strictObject({
        prompt: label,
        choices: distinct,
        correctIndex: z.int().nonnegative(),
        ...z.strictObject(feedback).partial().shape,
      })
      .refine((c) => c.correctIndex < c.choices.length, 'Answer outside choices'),
  }),
  z.strictObject({
    ...automatic,
    type: z.literal('multiple'),
    config: z
      .strictObject({
        prompt: label,
        choices: distinct,
        correctIndices: z.array(z.int().nonnegative()).min(2),
        ...feedback,
      })
      .refine(
        (c) =>
          new Set(c.correctIndices).size === c.correctIndices.length &&
          c.correctIndices.every((i) => i < c.choices.length),
        'Invalid answer set',
      ),
  }),
  z.strictObject({
    ...automatic,
    type: z.literal('boolean'),
    config: z.strictObject({
      title: label.optional(),
      prompt: label,
      answer: z.boolean(),
      ...feedback,
    }),
  }),
])
// The release compiler localizes prose, then validates it through this same union.
export type Activity = z.infer<typeof activitySchema>
export type Kind<T extends Activity['type']> = Extract<Activity, { type: T }>
