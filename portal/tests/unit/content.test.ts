import { readFileSync, mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { it, expect, afterEach } from 'vitest'
import { build } from 'vite'
import mdx from '@mdx-js/rollup'
import { collectRelease } from '../../tools/catalog.ts'
import { releasePlugin } from '../../tools/release-plugin.ts'
import { repositoryBase } from '../../tools/base.ts'
import { activitySchema } from '../../src/learning/activity.ts'
import { resourceSchema, topicSchema } from '../../src/content/schema.ts'

const dirs: string[] = []
afterEach(() => {
  for (const dir of dirs.splice(0)) rmSync(dir, { recursive: true, force: true })
})

const activity = {
  type: 'quiz',
  id: 'quiz-one',
  completion: 'automatic',
  config: { prompt: 'Test', choices: ['A', 'B'], correctIndex: 0 },
}
const topic = {
  id: 'sample',
  title: 'Sample',
  weekId: 'open',
  order: 1,
  objectives: ['Test'],
  body: 'sample.mdx',
  activities: [activity],
  resourceIds: ['shared'],
}
const resource = {
  id: 'shared',
  title: 'Example',
  description: 'Sample',
  category: 'docs',
  url: 'https://example.org',
  weekIds: ['open', 'locked'],
}
function fixture() {
  // Vite treats a '#' in some Windows temp paths as a URL fragment for raw imports.
  const root = mkdtempSync(join(process.cwd(), '.club-test-'))
  dirs.push(root)
  const dir = join(root, 'content')
  function write(path: string, value: unknown) {
    writeFileSync(join(dir, path), typeof value === 'string' ? value : JSON.stringify(value))
  }
  for (const id of ['open', 'locked']) mkdirSync(join(dir, 'weeks', id), { recursive: true })
  write('course.json', {
    id: 'test',
    title: 'Test',
    announcements: [{ id: 'secret', title: 'LOCKED_NEWS', message: 'Hidden', weekId: 'locked' }],
    phases: [{ id: 'phase', order: 1, title: 'Phase' }],
    weeks: [
      { id: 'open', phaseId: 'phase', title: 'Open', order: 1, status: 'released' },
      { id: 'locked', phaseId: 'phase', title: 'Upcoming', order: 2, status: 'upcoming' },
    ],
  })
  mkdirSync(join(dir, 'downloads'))
  write('downloads/hidden.txt', 'LOCKED_FILE')
  write('weeks/locked/week.json', 'LOCKED_ASSIGNMENT')
  write('resources.json', [
    { ...resource, id: 'hidden', weekIds: ['locked'], file: 'hidden.txt', url: undefined },
    resource,
    { ...resource, id: 'private', title: 'LOCKED_RESOURCE', weekIds: ['locked'] },
  ])
  write('weeks/open/week.json', {
    description:
      'Explore the practice workspace and check your progress. Development content only.',
    objectives: ['Navigate a sample topic.', 'Record a practice step.'],
    resourceIds: ['shared'],
    assignment: {
      id: 'task-beta',
      title: 'Practice review 2',
      objectives: ['Review the sample.'],
      requirements: ['Use the practice page.'],
      instructions: ['Read the example.', 'Review your checklist.'],
      criteria: ['Both checks are complete.'],
      challenges: ['Open a second resource.'],
      checklist: [
        { id: 'beta-read', label: 'Read the example' },
        { id: 'beta-check', label: 'Review the result' },
      ],
      reflections: [{ id: 'beta-notes', label: 'What helped you?' }],
    },
  })
  write('weeks/open/topics.json', [topic])
  write('weeks/open/sample.mdx', '# RELEASED_BODY')
  write('weeks/locked/topics.json', 'LOCKED_TOPIC')
  write('weeks/locked/sample.mdx', '# LOCKED_BODY')
  write('weeks/open/sample.id.mdx', '# CONTOH')
  write('id.json', {
    ...JSON.parse(readFileSync('tests/fixture/id.json', 'utf8')),
    Test: 'Uji',
    Phase: 'Fase',
    Open: 'Terbuka',
    Upcoming: 'Mendatang',
    Example: 'Contoh',
    Sample: 'Contoh',
    docs: 'Dokumen',
    A: 'A',
    B: 'B',
  })
  return { root, dir, write }
}

it('publishes only released topics and resource associations', async () => {
  const { dir } = fixture()
  const { catalog, bodies } = await collectRelease(dir)
  expect(catalog.course.weeks).toHaveLength(2)
  expect(catalog.topics).toEqual([topic])
  expect(catalog.resources).toEqual([{ ...resource, weekIds: ['open'] }])
  expect([...bodies.values()]).toEqual(['weeks/open/sample.mdx'])
})

it('excludes locked bodies and data from all emitted chunks of a real Vite build', async () => {
  const { root } = fixture()
  writeFileSync(join(root, 'entry.js'), "export {lessons,catalog} from 'virtual:club-content'")
  const result = await build({
    root,
    configFile: false,
    logLevel: 'error',
    publicDir: false,
    plugins: [releasePlugin(), mdx()],
    build: {
      write: false,
      lib: { entry: join(root, 'entry.js'), formats: ['es'], fileName: 'fixture' },
      rolldownOptions: { external: ['react/jsx-runtime'] },
    },
  })
  const output = [result].flat().flatMap((bundle) => ('output' in bundle ? bundle.output : []))
  const chunks = output
    .map((item) => (item.type === 'chunk' ? item.code : String(item.source)))
    .join(' ')
  expect(chunks).toContain('RELEASED_BODY')
  expect(chunks).toContain('Upcoming')
  expect(chunks).not.toMatch(
    /LOCKED_BODY|LOCKED_TOPIC|LOCKED_RESOURCE|LOCKED_ASSIGNMENT|LOCKED_NEWS|LOCKED_FILE|hidden\.txt/,
  )
})

it.each([
  [{ ...topic, activities: [activity, activity] }, 'Duplicate ID'],
  [{ ...topic, weekId: 'locked' }, 'Wrong week'],
  [{ ...topic, resourceIds: ['unknown'] }, 'Missing resource'],
  [{ ...topic, requiredActivityIds: ['missing'] }, 'Unknown required activity'],
  [{ ...topic, body: 'missing.mdx' }, 'ENOENT'],
])('fails closed on invalid topic %o', async (invalid, message) => {
  const { dir, write } = fixture()
  write('weeks/open/topics.json', [invalid])
  await expect(collectRelease(dir)).rejects.toThrow(message)
})

it('fails on malformed released MDX', async () => {
  const { dir, write } = fixture()
  write('weeks/open/sample.mdx', '<Unclosed>')
  await expect(collectRelease(dir)).rejects.toThrow()
})

it('blocks direct imports of unreleased lesson files even outside the catalog', async () => {
  const { root } = fixture()
  const entry = join(root, 'entry.js')
  writeFileSync(entry, "export {default} from './content/weeks/locked/sample.mdx?raw'")
  await expect(
    build({
      root,
      configFile: false,
      logLevel: 'silent',
      publicDir: false,
      plugins: [releasePlugin()],
      build: { write: false, lib: { entry, formats: ['es'], fileName: 'blocked' } },
    }),
  ).rejects.toThrow(/Only validated released lesson imports/)
})

it('rejects invalid course references even for public locked metadata', async () => {
  const { dir, write } = fixture()
  write('course.json', {
    id: 'test',
    title: 'Test',
    phases: [{ id: 'phase', title: 'Phase', order: 1 }],
    weeks: [{ id: 'locked', phaseId: 'missing', title: 'Upcoming', status: 'upcoming', order: 1 }],
  })
  write('resources.json', [])
  await expect(collectRelease(dir)).rejects.toThrow('Unknown phase missing')
})

it('validates activity policy, configuration, paths and URLs', () => {
  expect(activitySchema.safeParse({ ...activity, completion: 'manual' }).success).toBe(false)
  expect(
    activitySchema.safeParse({ ...activity, config: { ...activity.config, correctIndex: 2 } })
      .success,
  ).toBe(false)
  expect(topicSchema.safeParse({ ...topic, body: '../draft.mdx' }).success).toBe(false)
  expect(resourceSchema.safeParse({ ...resource, url: 'http://example.org' }).success).toBe(false)
  expect(resourceSchema.safeParse({ ...resource, url: 'bad!' }).success).toBe(false)
  expect(resourceSchema.safeParse({ ...resource, url: 'https://user@example.org' }).success).toBe(
    false,
  )
})

it('accepts repository and root bases only', () => {
  expect(repositoryBase('/')).toBe('/')
  expect(repositoryBase('/club-42/')).toBe('/club-42/')
  expect(() => repositoryBase('//other/path')).toThrow()
})
it('blocks skipped releases and unresolved announcements', async () => {
  const { dir, write } = fixture()
  const course = JSON.parse(readFileSync(join(dir, 'course.json'), 'utf8'))
  course.weeks[0].status = 'upcoming'
  course.weeks[1].status = 'released'
  write('course.json', course)
  await expect(collectRelease(dir)).rejects.toThrow('Release order skips')
  course.announcements[0].weekId = 'unknown'
  write('course.json', course)
  await expect(collectRelease(dir)).rejects.toThrow('Unknown week for announcement')
})
it('requires referenced assignment and download files and globally unique checklist IDs', async () => {
  const { dir, write } = fixture()
  const week = JSON.parse(readFileSync(join(dir, 'weeks/open/week.json'), 'utf8'))
  week.assignment.checklist[0].id = 'sample'
  write('weeks/open/week.json', week)
  await expect(collectRelease(dir)).rejects.toThrow('Duplicate ID: sample')
  write('resources.json', [{ ...resource, url: undefined, file: 'missing.txt' }])
  await expect(collectRelease(dir)).rejects.toThrow(/missing.txt/)
})
it.each([
  '<Activity id="missing" />',
  '<Activity id="quiz-one" />\n\n<Activity id="quiz-one" />',
  '<Activity id={variable} />',
])('rejects invalid MDX slot %s', async (body) => {
  const { dir, write } = fixture()
  write('weeks/open/sample.mdx', body)
  await expect(collectRelease(dir)).rejects.toThrow(/activity|Activity/)
})
it.each(['src/learning/local.ts', 'runtime-validation/worker.js', 'task-01-poc/loader.js'])(
  'refuses a production import from %s',
  async (path) => {
    const { root } = fixture()
    const entry = join(root, path)
    mkdirSync(join(entry, '..'), { recursive: true })
    writeFileSync(entry, "export const marker = 'blocked'")
    await expect(
      build({
        root,
        configFile: false,
        logLevel: 'silent',
        plugins: [releasePlugin()],
        build: { write: false, lib: { entry, formats: ['es'], fileName: 'blocked' } },
      }),
    ).rejects.toThrow(/Unapproved runtime module|Runtime artifacts are prohibited/)
  },
)

it('rejects missing localized bodies, changed code and unsupported locales', async () => {
  const { dir, write } = fixture()
  const local = 'weeks/open/sample.id.mdx'
  rmSync(join(dir, local))
  await expect(collectRelease(dir)).rejects.toThrow(/sample.id.mdx/)
  write('weeks/open/sample.mdx', '~~~luau\nprint(1)\n~~~')
  write(local, '~~~luau\nprint(2)\n~~~')
  await expect(collectRelease(dir)).rejects.toThrow(/structure, code or activity/)
  write('fr.json', {})
  await expect(collectRelease(dir)).rejects.toThrow(/Unsupported catalog locale/)
})
it('rejects an Indonesian choice collision', async () => {
  const { dir, write } = fixture()
  const dict = JSON.parse(readFileSync(join(dir, 'id.json'), 'utf8'))
  write('id.json', { ...dict, B: dict.A })
  await expect(collectRelease(dir)).rejects.toThrow(/Choices must be distinct/)
})
