import './check-bundle.ts'
import { strict as assert } from 'node:assert'
import { createHash } from 'node:crypto'
import { lstatSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { repositoryBase } from './base.ts'
import { collectRelease } from './catalog.ts'

// Freeze the initial release scope. Change these expectations with each approved promotion.
const { catalog, downloads } = await collectRelease('content')
assert.deepEqual(
  catalog.course.weeks.map((week) => week.status),
  ['released', ...Array(7).fill('upcoming')],
)
assert.equal(catalog.topics.length, 11)
assert.equal(catalog.topics.flatMap((t) => t.activities).length, 18)
assert.equal(catalog.resources.length, 7)
assert.equal(downloads.size, 0)
assert.equal(catalog.details.length, 1)
assert.equal(catalog.details[0]?.assignment.localReview, true)
assert.equal(catalog.details[0]?.assignment.checklist.length, 5)

const base = repositoryBase()
const html = readFileSync('dist/index.html', 'utf8')
const links = Array.from(html.matchAll(/(?:src|href)="([^"]+)"/g), (match) => match[1]!)
assert(links.length >= 3 && links.every((url) => url.startsWith(base + 'assets/')))
const sha = (data: Buffer | string) => createHash('sha256').update(data).digest('hex')
const files: string[] = []
function visit(dir: string) {
  assert(lstatSync('dist/' + dir).isDirectory())
  for (const entry of readdirSync('dist/' + dir)) {
    const path = dir + entry
    if (path === 'assets') {
      visit('assets/')
      continue
    }
    assert(lstatSync('dist/' + path).isFile(), path)
    assert(
      /^(?:index\.html|(?:App-LICENSES|Editor-LICENSES|Language-LICENSES|Inter-LICENSE)\.txt|assets\/[a-zA-Z0-9_-][a-zA-Z0-9_.-]*\.(?:js|css|woff2|svg))$/.test(
        path,
      ),
      path,
    )
    files.push(path)
  }
}
visit('')
for (const url of links) assert(files.includes(url.slice(base.length)), url)
const manifest = files
  .sort()
  .map((path) => sha(readFileSync('dist/' + path)) + '  ' + path + '\n')
  .join('')
writeFileSync('release.sha256', manifest)
console.log('Verified', files.length, 'files for', base, 'Inventory SHA-256', sha(manifest))
if (process.argv.includes('--approved'))
  assert.equal(process.env.APPROVED_INVENTORY, sha(manifest), 'Missing or mismatched approval')
