import { defineConfig } from '@playwright/test'
import { repositoryBase } from './tools/base.ts'

const base = repositoryBase()
const dev = 'http://127.0.0.1:5173' + base
const preview = 'http://127.0.0.1:4173' + base
export default defineConfig({
  testDir: 'tests/browser',
  reporter: 'list',
  // Windows WebKit can lose keyboard focus even when another project owns the second worker.
  workers: process.platform === 'win32' ? 1 : 2,
  use: { baseURL: preview, screenshot: 'only-on-failure' },
  projects: [
    { name: 'dev', use: { browserName: 'chromium', baseURL: dev } },
    ...(['firefox', 'webkit'] as const).map((browserName) => ({
      name: 'dev-' + browserName,
      // Serialize WebKit keyboard checks to avoid competing focus between its windows on Windows.
      workers: browserName === 'webkit' ? 1 : 2,
      use: { browserName, baseURL: dev },
      testMatch: ['**/interaction.spec.ts', '**/core.spec.ts'],
    })),
    ...(['chromium', 'firefox', 'webkit'] as const).map((browserName) => ({
      name: browserName,
      use: { browserName },
      testIgnore: ['**/core.spec.ts', '**/design.spec.ts', '**/interaction.spec.ts'],
    })),
  ],
  webServer: [
    {
      command: 'npm run dev:fixture -- --host 127.0.0.1 --port 5173 --strictPort',
      url: dev,
      reuseExistingServer: false,
    },
    {
      // Allow a separate read-only local preview on another port during validation.
      command: 'npm run preview -- --host 127.0.0.1 --port 4173 --strictPort --bypass-lock',
      url: preview,
      reuseExistingServer: false,
    },
  ],
})
