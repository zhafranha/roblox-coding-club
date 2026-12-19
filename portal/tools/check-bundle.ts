import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'

const weekOnePrivate =
  (
    JSON.parse(readFileSync('content/course.json', 'utf8')).weeks as {
      id: string
      status: string
    }[]
  ).find((w) => w.id === 'week-01')?.status !== 'released'
const files = readdirSync('dist', { recursive: true, encoding: 'utf8' }).filter((file) =>
  statSync(join('dist', file)).isFile(),
)
if (!files.includes('index.html')) throw new Error('Missing build entry point')
for (const notice of [
  'App-LICENSES.txt',
  'Editor-LICENSES.txt',
  'Language-LICENSES.txt',
  'Inter-LICENSE.txt',
]) {
  if (!files.includes(notice)) throw Error('Missing notice ' + notice)
}
const blocked =
  /runtime-validation|local-frame|fedcdb965c67|BrowserLuau|127\.0\.0\.1:4187|worker\.js|payload\.js|task-01-poc|luau-web|luau\.web\.|asyncify|LuauState|\.wasm\b|application\/wasm|AGFzbQ/i
for (const file of files) {
  const data = readFileSync(join('dist', file))
  if (
    /\.map$|\.mdx?$|\.tsx?$|\.env\b/i.test(file) ||
    /sourceMappingURL=|https?:\/\/(?:127\.0\.0\.1|localhost)(?:[:/]|$)|[A-Z]:[\\/]+Users[\\/]+|\/@vite\/client|\/@fs\//i.test(
      data.toString('utf8'),
    )
  )
    throw Error('Development data in ' + file)
  if (
    /content[\\/]drafts|PHASE 1 WEEK 1 PART/i.test(file + ' ' + data.toString('utf8')) ||
    (weekOnePrivate &&
      /w1-coin-touch|w1-game-loop|w1-mission|w1-ref-setup/i.test(data.toString('utf8')))
  )
    throw Error('Private course material in ' + file)
  if (
    /showcase|workspace-demo|club-fixture|Test data|Practice workspace|fixture-alpha|fixture-beta|practice-lab|LOCKED_BODY|Contoh latihan|Ruang latihan 1|platform-diagram/i.test(
      file,
    ) ||
    /\/showcase|workspace-demo|club-fixture|Test data|Practice workspace|fixture-alpha|fixture-beta|practice-lab|LOCKED_BODY|Contoh latihan|Ruang latihan 1|platform-diagram/i.test(
      data.toString('utf8'),
    )
  ) {
    throw new Error(`Development-only marker found in ${file}`)
  }
  if (
    blocked.test(file) ||
    data.includes(Buffer.from([0, 97, 115, 109, 1, 0, 0, 0])) ||
    blocked.test(data.toString('utf8'))
  ) {
    throw new Error(`Unapproved runtime marker in ${file}`)
  }
}
console.log(
  `Checked ${files.length} build files. No experimental runtime or fixture/showcase markers found.`,
)
