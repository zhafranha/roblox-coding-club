import { readFileSync } from 'node:fs'
import mdx from '@mdx-js/rollup'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { repositoryBase } from './tools/base.ts'
import { releasePlugin } from './tools/release-plugin.ts'

export default defineConfig(({ command, mode, isPreview }) => {
  return {
    define: { __LOCAL_LUAU__: 'false' },
    base: repositoryBase(),
    publicDir: false,
    plugins: [
      releasePlugin(
        command === 'serve' && !isPreview && mode === 'fixture' ? 'tests/fixture' : 'content',
      ),
      {
        name: 'third-party-notices',
        apply: 'build',
        generateBundle() {
          this.emitFile({
            type: 'asset',
            fileName: 'Inter-LICENSE.txt',
            source: readFileSync('node_modules/@fontsource-variable/inter/LICENSE'),
          })
          this.emitFile({
            type: 'asset',
            fileName: 'Language-LICENSES.txt',
            source: ['i18next', 'react-i18next', 'html-parse-stringify']
              .map((pkg) => pkg + '\n' + readFileSync('node_modules/' + pkg + '/LICENSE', 'utf8'))
              .join('\n\n'),
          })
          const app = [
            'react',
            'react-dom',
            'scheduler',
            'react-router',
            'cookie',
            'set-cookie-parser',
            'lucide-react',
            'zod',
            'tailwindcss',
            'vite',
          ]
          this.emitFile({
            type: 'asset',
            fileName: 'App-LICENSES.txt',
            source: app
              .map((pkg) => {
                const extension = pkg === 'react-router' || pkg === 'vite' ? '.md' : ''
                const license = readFileSync('node_modules/' + pkg + '/LICENSE' + extension, 'utf8')
                return (
                  pkg +
                  '\n' +
                  (pkg === 'vite'
                    ? license.split('# Licenses of bundled dependencies')[0]
                    : license)
                )
              })
              .join('\n\n'),
          })
          const editor = [
            '@codemirror/commands',
            '@codemirror/language',
            '@codemirror/legacy-modes',
            '@codemirror/state',
            '@codemirror/streamparser',
            '@codemirror/view',
            '@lezer/common',
            '@lezer/highlight',
            '@lezer/lr',
            '@marijn/find-cluster-break',
            'crelt',
            'style-mod',
            'w3c-keyname',
          ]
          this.emitFile({
            type: 'asset',
            fileName: 'Editor-LICENSES.txt',
            source: editor
              .map((pkg) => pkg + '\n' + readFileSync('node_modules/' + pkg + '/LICENSE', 'utf8'))
              .join('\n\n'),
          })
        },
      },
      { enforce: 'pre', ...mdx() },
      react(),
      tailwindcss(),
    ],
    optimizeDeps: { entries: ['index.html'] },
    build: { assetsInlineLimit: 0 },
  }
})
