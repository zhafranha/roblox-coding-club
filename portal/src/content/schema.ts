import { z } from 'zod'
import { activitySchema, responseField } from '../learning/activity.ts'
import { distinctIds, id } from '../shared/id.ts'

const title = z.string().trim().min(1)
const ordered = { id, title, order: z.int().positive() }
export const courseSchema = z.strictObject({
  id,
  title,
  description: title.optional(),
  announcements: z
    .array(z.strictObject({ id, title, message: title, weekId: z.optional(id) }))
    .default([]),
  phases: z.array(z.strictObject({ ...ordered, description: title.optional() })).min(1),
  weeks: z
    .array(z.strictObject({ ...ordered, phaseId: id, status: z.enum(['released', 'upcoming']) }))
    .min(1),
})
export const topicSchema = z.strictObject({
  id,
  title,
  weekId: id,
  order: ordered.order,
  objectives: z.array(title).min(1),
  body: z.string().regex(/^[a-z][a-z0-9-]*\.mdx$/),
  activities: z.array(activitySchema).min(1),
  requiredActivityIds: z.optional(distinctIds.check(z.minLength(1))),
  resourceIds: distinctIds,
})
const secureUrl = z.url({ protocol: /^https$/ }).refine((raw) => {
  if (!URL.canParse(raw)) return false
  const url = new URL(raw)
  return !url.username && !url.password
}, 'Credentials are not allowed in URLs')
const statements = z.array(title).min(1)
const prompts = z.array(z.strictObject({ id, label: title })).min(1)
export const assignmentSchema = z
  .strictObject({
    id,
    title,
    objectives: statements,
    requirements: statements,
    instructions: statements,
    criteria: statements,
    challenges: z.array(title).default([]),
    checklist: prompts,
    reflections: z.array(responseField).min(1),
    localReview: z.literal(true).optional(),
    submissionUrl: secureUrl.optional(),
  })
  .refine((a) => !a.localReview || !a.submissionUrl, 'Local review cannot specify a submission URL')
export const detailSchema = z.strictObject({
  description: title,
  objectives: statements,
  resourceIds: distinctIds,
  sections: z.array(z.strictObject({ title, instructions: statements })).optional(),
  assignment: assignmentSchema,
  session: z
    .strictObject({
      title,
      minutes: z.int().positive(),
      description: title,
      objectives: statements,
      preparation: title,
      tools: title,
      agenda: z.array(z.strictObject({ title, description: title })).min(1),
      nextSteps: title,
    })
    .optional(),
})
export const resourceSchema = z
  .strictObject({
    id,
    title,
    description: title,
    category: title,
    weekIds: distinctIds.check(z.minLength(1)),
    url: secureUrl.optional(),
    file: z
      .string()
      .regex(/^[a-z][a-z0-9-]*\.(pdf|txt|csv|png|jpg|rbxl|rbxlx)$/)
      .optional(),
  })
  .refine((r) => Boolean(r.url) !== Boolean(r.file), 'Provide exactly one HTTPS URL or local file')
export type Week = z.infer<typeof courseSchema>['weeks'][number]
export type Assignment = z.infer<typeof assignmentSchema>
export type Detail = z.infer<typeof detailSchema> & { weekId: string }
export type Course = z.infer<typeof courseSchema>
export type Topic = z.infer<typeof topicSchema> & { inline?: string[] }
export type Resource = z.infer<typeof resourceSchema>
export interface Catalog {
  course: Course
  details: Detail[]
  topics: Topic[]
  resources: Resource[]
}
