import { z } from 'zod'
import {
  courseSchema,
  topicSchema,
  detailSchema,
  resourceSchema,
  type Catalog,
} from '../src/content/schema.ts'
const prose = new Set(
  'title message description category objectives requirements instructions criteria challenges label prompt choices steps explanation incorrect hint placeholder responseGuidance behavior reasoning actual flag objects testing mistakes objective preparation tools nextSteps'.split(
    ' ',
  ),
)
export const dictionary = z.record(z.string(), z.string().trim().min(1))
export function localizeCatalog(catalog: Catalog, strings: Record<string, string>): Catalog {
  function visit(value: unknown, field: string, parent: string): unknown {
    if (Array.isArray(value)) return value.map((item) => visit(item, field, parent))
    if (value && typeof value === 'object')
      return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, visit(v, k, field)]))
    if (
      typeof value === 'string' &&
      (prose.has(field) || (field === 'expected' && parent === 'guide'))
    ) {
      if (!Object.hasOwn(strings, value))
        throw Error('Missing Indonesian translation for ' + field + ': ' + value)
      return strings[value]
    }
    return value
  }
  const result = visit(catalog, '', '') as Catalog
  courseSchema.parse(result.course)
  for (const { inline, ...topic } of result.topics) {
    void inline
    topicSchema.parse(topic)
  }
  for (const { weekId, ...detail } of result.details) {
    void weekId
    detailSchema.parse(detail)
  }
  z.array(resourceSchema).parse(result.resources)
  return result
}
export function validateMessages(en: Record<string, string>, id: Record<string, string>) {
  dictionary.parse(id)
  if (JSON.stringify(Object.keys(en).sort()) !== JSON.stringify(Object.keys(id).sort()))
    throw Error('Interface translation keys differ')
  const params = (s: string) =>
    JSON.stringify([...s.matchAll(/{{\s*(\w+)\s*}}/g)].map((m) => m[1]).sort())
  for (const key of Object.keys(en))
    if (params(en[key]!) !== params(id[key]!)) throw Error('Interpolation differs: ' + key)
}
