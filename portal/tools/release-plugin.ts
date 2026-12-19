import { resolve } from 'node:path'
import { normalizePath, type Plugin } from 'vite'
import { collectRelease, type Release } from './catalog.ts'

const name = 'virtual:club-content'
const internal = '\0' + name

// Only literal imports for released files are emitted. A runtime filter on a glob
// would still publish every matched lesson as a downloadable chunk.
export function releasePlugin(folder = 'content'): Plugin {
  let root: string
  let release: Release
  let allowed: Set<string>
  return {
    name: 'club-content',
    enforce: 'pre',
    configResolved(config) {
      if (
        folder.startsWith('content/drafts/') &&
        (config.command !== 'serve' || config.server.host !== '127.0.0.1')
      ) {
        throw Error('Private review requires a loopback development server')
      }
      root = normalizePath(resolve(config.root, folder))
    },
    async buildStart() {
      release = await collectRelease(root)
      allowed = new Set(
        [
          ...release.bodies.values(),
          ...Array.from(release.bodies.values(), (p) => p.replace(/\.mdx$/, '.id.mdx')),
          ...release.downloads.values(),
        ].map((path) => root + '/' + path),
      )
      this.addWatchFile(root)
    },
    resolveId(id) {
      if (id === name) return internal
    },
    load(id) {
      if (id === internal) {
        const loaders = [...release.bodies].map(
          ([topic, file]) =>
            JSON.stringify(topic) +
            ':()=>Promise.all([import(' +
            JSON.stringify('/' + folder + '/' + file) +
            '),import(' +
            JSON.stringify('/' + folder + '/' + file.replace(/\.mdx$/, '.id.mdx')) +
            ')]).then(([en,id])=>({default:props=>(props.locale==="id"?id:en).default(props)}))',
        )
        const assets = [...release.downloads].map(
          ([id]) => JSON.stringify(id) + ':' + 'asset_' + id.replaceAll('-', '_'),
        )
        const imports = [...release.downloads].map(
          ([id, file]) =>
            'import asset_' +
            id.replaceAll('-', '_') +
            ' from ' +
            JSON.stringify('/' + folder + '/' + file + '?url') +
            ';',
        )
        return (
          imports.join('') +
          'export const downloads={' +
          assets.join(',') +
          '};export const catalog=' +
          JSON.stringify(release.catalog) +
          ';export const indonesianCatalog=' +
          JSON.stringify(release.indonesianCatalog) +
          ';export const lessons={' +
          loaders.join(',') +
          '};'
        )
      }
      const path = normalizePath(id.split('?')[0]!)
      if (path.startsWith(root + '/') && !allowed.has(path)) {
        throw new Error('Only validated released lesson imports are allowed: ' + path)
      }
      if (
        path.includes('/runtime-validation/') ||
        path.includes('/tools/local-frame') ||
        path.includes('/task-01-poc/') ||
        path.includes('/luau-web/') ||
        path.endsWith('.wasm')
      ) {
        throw new Error('Runtime artifacts are prohibited in the portal module graph')
      }
    },
    generateBundle(_, bundle) {
      for (const asset of Object.values(bundle)) {
        if (
          asset.type === 'chunk' &&
          asset.moduleIds.some((id) =>
            /runtime-validation|task-01-poc|luau-web|\/learning\/local\.ts|local-frame|\.wasm/i.test(
              normalizePath(id),
            ),
          )
        )
          throw Error('Unapproved runtime module in ' + asset.fileName)
      }
    },
    configureServer(server) {
      // The release list and the generated module must change together.
      server.watcher.add(root)
      server.watcher.on('all', (_, file) => {
        if (normalizePath(file).startsWith(root + '/')) void server.restart()
      })
    },
  }
}
