import { dictionary, localizeCatalog, validateMessages } from './localize.ts'
import en from '../src/i18n/en.json' with { type: 'json' }
import id from '../src/i18n/id.json' with { type: 'json' }
import { activityFields } from '../src/learning/fields.ts'
import { readFileSync, realpathSync, readdirSync } from 'node:fs'
import { resolve, join } from 'node:path'
import { compile } from '@mdx-js/mdx'
import { z } from 'zod'
import {
  courseSchema,
  detailSchema,
  type Detail,
  resourceSchema,
  topicSchema,
  type Topic,
  type Catalog,
} from '../src/content/schema.ts'

function unique(values: (string | number)[], label: string) {
  const seen = new Set<string | number>()
  for (const value of values) {
    if (seen.has(value)) throw new Error(`Duplicate ${label}: ${value}`)
    seen.add(value)
  }
}

function read(root: string, path: string) {
  const file = resolve(root, path)
  if (realpathSync(file) !== file) throw new Error(`Use a regular file with exact casing: ${path}`)
  return readFileSync(file, 'utf8')
}

function json<T>(root: string, path: string, schema: z.ZodType<T>): T {
  try {
    return schema.parse(JSON.parse(read(root, path)))
  } catch (error) {
    throw new Error(`Invalid ${path}: ${String(error)}`, { cause: error })
  }
}

export interface Release {
  indonesianCatalog: Catalog
  catalog: Catalog
  downloads: Map<string, string>
  bodies: Map<string, string>
}

export async function collectRelease(contentDir: string): Promise<Release> {
  const root = realpathSync(contentDir)
  for (const name of readdirSync(root)) {
    if (/^[a-z]{2}(?:-[A-Za-z]+)?\.json$/.test(name) && name !== 'id.json')
      throw Error('Unsupported catalog locale: ' + name)
  }
  const course = json(root, 'course.json', courseSchema)
  const allResources = json(root, 'resources.json', z.array(resourceSchema))
  for (const group of [course.phases, course.weeks]) {
    unique(
      group.map((item) => item.order),
      'order',
    )
    group.sort((a, b) => a.order - b.order)
  }
  const ids = [
    course.id,
    ...course.announcements.map((a) => a.id),
    ...course.phases.map((p) => p.id),
    ...course.weeks.map((w) => w.id),
    ...allResources.map((r) => r.id),
  ]
  unique(ids, 'ID')
  const byWeek = new Map(course.weeks.map((w) => [w.id, w]))
  course.announcements = course.announcements.filter((a) => {
    if (!a.weekId) return true
    if (!byWeek.has(a.weekId)) throw new Error('Unknown week for announcement ' + a.id)
    return byWeek.get(a.weekId)?.status === 'released'
  })
  const resources = allResources
    .map((resource) => ({
      ...resource,
      weekIds: resource.weekIds.filter((weekId) => {
        const week = byWeek.get(weekId)
        if (!week) throw new Error(`Unknown week ${weekId} in ${resource.id}`)
        return week.status === 'released'
      }),
    }))
    .filter((resource) => resource.weekIds.length)
  const downloads = new Map<string, string>()
  for (const resource of resources) {
    if (resource.file) {
      const file = 'downloads/' + resource.file
      if (realpathSync(resolve(root, file)) !== resolve(root, file))
        throw new Error('Invalid file ' + file)
      downloads.set(resource.id, file)
    }
  }
  const details: Detail[] = []
  let upcoming = false
  const topics: Topic[] = []
  const bodies = new Map<string, string>()
  for (const week of course.weeks) {
    if (!course.phases.some((phase) => phase.id === week.phaseId))
      throw new Error(`Unknown phase ${week.phaseId}`)
    if (week.status !== 'released') {
      upcoming = true
      continue
    }
    if (upcoming) throw new Error('Release order skips an upcoming week before ' + week.id)

    const dir = 'weeks/' + week.id + '/'
    const detail = json(root, dir + 'week.json', detailSchema)
    const { assignment } = detail
    ids.push(
      assignment.id,
      ...[...assignment.checklist, ...assignment.reflections].map((item) => item.id),
    )
    details.push({ ...detail, weekId: week.id })
    const validateResources = (refs: string[], owner: string) => {
      for (const ref of refs)
        if (!resources.some((r) => r.id === ref && r.weekIds.includes(week.id)))
          throw new Error('Missing resource ' + ref + ' for ' + owner)
    }
    validateResources(detail.resourceIds, week.id)
    const items = json(root, dir + 'topics.json', z.array(topicSchema).min(1))
    unique(
      items.map((t) => t.order),
      'topic order',
    )
    unique(
      items.map((t) => t.body),
      'body',
    )
    for (const topic of items.sort((a, b) => a.order - b.order)) {
      if (topic.weekId !== week.id) throw new Error(`Wrong week for ${topic.id}`)
      ids.push(
        topic.id,
        ...topic.activities.flatMap((a) => [a.id, ...activityFields(a).map((f) => f.id)]),
      )
      for (const [index, a] of topic.activities.entries()) {
        const guide = a.type === 'studio' ? a.config.guide : undefined
        if (
          guide?.codeFrom &&
          !topic.activities
            .slice(0, index)
            .some(
              (other) =>
                other.type === 'guided' &&
                other.id === guide.codeFrom &&
                other.config.completedCode === guide.code,
            )
        )
          throw Error('Missing or inconsistent guided script for ' + a.id)
      }
      validateResources(topic.resourceIds, topic.id)
      for (const required of topic.requiredActivityIds ?? [])
        if (!topic.activities.some((a) => a.id === required))
          throw new Error('Unknown required activity ' + required + ' in ' + topic.id)
      const path = dir + topic.body
      const source = read(root, path)
      if (!source.trim()) throw new Error(`Empty MDX: ${path}`)
      const inline: string[] = []
      const signature: string[] = []
      await compile(
        { value: source, path: join(root, path) },
        { remarkPlugins: [() => (tree: unknown) => collectSlots(tree, inline, path, signature)] },
      )
      unique(inline, 'inline activity in ' + path)
      for (const ref of inline)
        if (!topic.activities.some((a) => a.id === ref))
          throw Error('Missing activity ' + ref + ' in ' + path)
      const counterpart = path.replace(/\.mdx$/, '.id.mdx')
      const otherRefs: string[] = [],
        otherSignature: string[] = []
      const localized = read(root, counterpart)
      if (!localized.trim()) throw Error('Empty Indonesian MDX ' + path)
      await compile(localized, {
        remarkPlugins: [
          () => (tree: unknown) => collectSlots(tree, otherRefs, counterpart, otherSignature),
        ],
      })
      if (JSON.stringify([signature, inline]) !== JSON.stringify([otherSignature, otherRefs]))
        throw Error('Localized MDX structure, code or activity differs: ' + path)
      topics.push(inline.length ? { ...topic, inline } : topic)
      bodies.set(topic.id, path)
    }
  }
  unique(ids, 'ID')
  validateMessages(en, id)
  const catalog = { course, topics, resources, details }
  const translations = json(root, 'id.json', dictionary)
  return { catalog, indonesianCatalog: localizeCatalog(catalog, translations), bodies, downloads }
}
function collectSlots(tree: unknown, ids: string[], path: string, signature: string[]) {
  const node = tree as {
    type: string
    value?: string
    lang?: string
    url?: string
    depth?: number
    name?: string
    attributes?: { type: string; name: string; value: unknown }[]
    children?: unknown[]
  }
  signature.push(
    JSON.stringify([
      node.type,
      node.name,
      node.depth,
      node.url,
      node.lang,
      node.children?.length,
      node.type === 'text' ? undefined : node.value,
      node.attributes?.filter((a) => a.name !== 'title').map((a) => [a.type, a.name, a.value]),
    ]),
  )
  if (node.name === 'Activity') {
    const attr = node.attributes?.[0]
    if (
      node.type !== 'mdxJsxFlowElement' ||
      node.attributes?.length !== 1 ||
      attr?.name !== 'id' ||
      typeof attr.value !== 'string' ||
      node.children?.length
    )
      throw Error('Use a standalone <Activity id="slug" /> in ' + path)
    ids.push(attr.value)
  }
  node.children?.forEach((child) => collectSlots(child, ids, path, signature))
}
