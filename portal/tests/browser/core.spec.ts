import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { readFileSync } from 'node:fs'

const first = 'schedule/week-01/fixture-alpha'
const key = 'coding-club:club-fixture:progress'

test('dashboard uses latest week and resumes the actual last MDX lesson', async ({ page }) => {
  await page.goto('./')
  await expect(page.locator('.week-card')).toContainText('Events, Loops & Functions')
  await page.getByRole('link', { name: 'Continue Learning' }).click()
  await expect(page.locator('pre code')).toContainText('print("Preview")')
  await expect(page.getByText('Reading the example')).toBeVisible()
  await page.getByText('Practice hint').click()
  await expect(page.getByText('Mark each finished activity below.')).toBeVisible()
  await page.getByRole('checkbox', { name: 'Read the example' }).check()
  await page.reload()
  await expect(page.getByRole('checkbox', { name: 'Read the example' })).toBeChecked()
  await page.getByRole('link', { name: /Next · Review/ }).click()
  await expect(page.locator('article h2')).toHaveText('Review the example · sample')
  await page.getByRole('link', { name: 'Student Home' }).first().click()
  await expect(page.locator('h1')).toHaveText('Welcome back!')
  await page.reload()
  await page.getByRole('link', { name: 'Continue Learning' }).click()
  await expect(page.locator('h1')).toHaveText('Review the example')
  await page.getByRole('link', { name: /Next · Practice/ }).click()
  await expect(page.locator('h1')).toHaveText('Practice workspace 2')
  await page.locator('.crumbs').getByText('Week 02').click()
  await page.getByRole('link', { name: /Previous · Week/ }).click()
  await expect(page.locator('main')).toContainText('1 of 2 steps complete')
  await expect(page.locator('main .badge').getByText('Complete', { exact: true })).toHaveCount(1)
  await page.goto('./#/schedule/week-02/fixture-alpha')
  await expect(page.locator('h1')).toHaveText('Lesson unavailable')
  await expect(page.getByText(/Check the link or return/)).toBeVisible()
})
test('assignment drafts, self-report, JSON round trip, invalid data, reset and cancel', async ({
  page,
}, info) => {
  await page.goto('./#/assignments')
  await page.getByRole('link', { name: /Practice review 1/ }).click()
  await page.getByLabel('Read the example').check()
  await page.getByLabel('What helped you?').fill('Local draft')
  await page.getByLabel('I have submitted my work').check()
  await page.reload()
  await expect(page.getByText('Self-reported', { exact: true })).toBeVisible()
  await expect(page.getByLabel('What helped you?')).toHaveValue('Local draft')
  await expect(page.getByLabel('Read the example')).toBeChecked()
  await page.goto('./#/progress')
  const promise = page.waitForEvent('download')
  await page.getByText('Export JSON').click()
  const download = await promise
  const path = info.outputPath('backup.json')
  await download.saveAs(path)
  expect(JSON.parse(readFileSync(path, 'utf8')).progress.reflections['alpha-notes']).toBe(
    'Local draft',
  )
  const upload = page.locator('input[type=file]')
  await upload.setInputFiles({
    name: 'invalid.json',
    mimeType: 'application/json',
    buffer: Buffer.from('{}'),
  })
  await expect(page.getByText(/Invalid or incompatible/)).toBeVisible()
  const reset = page.getByRole('button', { name: 'Reset progress', exact: true }).first()
  await reset.click()
  await page.keyboard.press('Escape')
  const saved = () => page.evaluate((key) => localStorage.getItem(key), key)
  expect(await saved()).toContain('Local draft')
  await reset.click()
  await page.getByRole('dialog').getByText('Reset progress', { exact: true }).click()
  await expect(page.getByText('Course progress reset.')).toBeVisible()
  expect(await saved()).not.toContain('Local draft')
  await upload.setInputFiles(path)
  await page.getByRole('dialog').getByText('Cancel', { exact: true }).click()
  await expect(upload).toBeFocused()
  expect(await saved()).not.toContain('Local draft')
  await upload.setInputFiles(path)
  await page.getByRole('dialog').getByText('Replace progress', { exact: true }).click()
  await expect(page.getByText('Backup restored.')).toBeVisible()
  await page.reload()
  expect(await saved()).toContain('Local draft')
})
test('filter canonical resources and download the local sheet', async ({ page }) => {
  await page.goto('./#/resources')
  await expect(page.locator('.resource-card')).toHaveCount(2)
  await page.getByRole('searchbox').fill('PLAIN text')
  await expect(page.locator('.resource-card')).toHaveCount(1)
  await page.getByLabel('Week', { exact: true }).selectOption('week-02')
  await expect(page.getByText('No matching resources')).toBeVisible()
  await page.getByText('Clear filters').click()
  await page.getByLabel('Category').selectOption('Worksheet')
  await expect(page.locator('.resource-card')).toHaveCount(1)
  const download = page.waitForEvent('download')
  await page.locator('.resource-card').click()
  expect((await download).suggestedFilename()).toBe('sheet.txt')
  await page.goto('./#/' + first)
  await expect(page.locator('a[download]')).toHaveCount(1)
  await expect(page.locator('a[target=_blank]')).toHaveAttribute('rel', 'noreferrer')
})
test('corrupt record stays intact until explicit recovery', async ({ page }) => {
  await page.goto('./')
  await page.evaluate((key) => localStorage.setItem(key, '{'), key)
  await page.reload()
  await page.goto('./#/' + first)
  await page.getByLabel('Read the example').check()
  await expect(page.getByText(/Unreadable saved data/)).toBeVisible()
  expect(await page.evaluate((key) => localStorage.getItem(key), key)).toBe('{')
  await page.goto('./#/progress')
  await page.getByText('Reset progress', { exact: true }).first().click()
  await page.getByRole('dialog').getByText('Reset progress', { exact: true }).click()
  await page.reload()
  await expect(page.getByText(/Changes are temporary/)).toHaveCount(0)
  expect(await page.evaluate((key) => localStorage.getItem(key), key)).toContain('"version":2')
})
test('storage denied keeps changes in memory', async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw Error('blocked')
      },
    }),
  )
  await page.goto('./#/' + first)
  await page.getByLabel('Read the example').check()
  await expect(page.getByLabel('Read the example')).toBeChecked()
  await expect(page.getByText(/Browser storage is blocked/)).toBeVisible()
})
test('keyboard navigation at narrow width', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 750 })
  await page.goto('./')
  const toggle = page.getByRole('button', { name: 'Open navigation' })
  await toggle.focus()
  await page.keyboard.press('Enter')
  await page.getByRole('dialog').getByText('Course Schedule').click()
  await expect(page.locator('main')).toBeFocused()
  await page.locator('a.week-line').last().click()
  await expect(page.locator('h1')).toHaveText('Events, Loops & Functions')
})
test('released pages fit all widths and meet representative axe checks', async ({ page }, info) => {
  test.skip(info.project.name !== 'dev')
  test.setTimeout(100000)
  for (const width of [1440, 768, 375, 320, 1024]) {
    await page.setViewportSize({ width, height: 960 })
    for (const [name, path] of Object.entries({
      home: '',
      schedule: 'schedule',
      week: 'schedule/week-01',
      lesson: first,
      assignment: 'assignments/task-alpha',
      progress: 'progress',
      resources: 'resources',
    })) {
      await page.goto('./#/' + path)
      await page.waitForURL((url) => url.hash === '#/' + path)
      await expect(page.locator('h1')).toBeVisible()
      if (name === 'lesson') await expect(page.locator('pre code')).toBeVisible()
      await page.evaluate(() => document.fonts.ready)
      expect.soft(await page.evaluate(() => document.documentElement.scrollWidth), name).toBe(width)
      if ([1440, 768, 375].includes(width))
        await page.screenshot({
          path: info.outputPath('core-fixture-' + name + '-' + width + '.png'),
          fullPage: true,
        })
      if (width === 1440 || width === 320) {
        const result = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
          .analyze()
        expect
          .soft(
            result.violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
            name,
          )
          .toEqual([])
      }
    }
  }
})
test('failed MDX request shows retry and leaves the shell navigable', async ({ page }) => {
  await page.route('**/alpha.mdx*', (route) => route.abort())
  await page.goto('./#/' + first)
  await expect(page.getByRole('button', { name: 'Retry' })).toBeVisible()
  await page.locator('.sidebar').getByText('Course Schedule').click()
  await expect(page.locator('h1')).toHaveText('Course Schedule')
})
test('ordinary fixture has a non-executing editor and no bridge', async ({ page }) => {
  const requests: string[] = []
  page.on('request', (req) => requests.push(req.url()))
  await page.goto('./#/schedule/week-02/practice-lab-code')
  const area = page.getByRole('region', { name: 'Loop workspace' })
  await expect(area.getByText('Execution unavailable')).toBeVisible({ timeout: 15000 })
  await expect(area.getByRole('button', { name: 'Run', exact: true })).toBeDisabled()
  await expect(area.locator('pre')).toBeEmpty()
  await expect(page.locator('iframe')).toHaveCount(0)
  expect(requests.some((u) => /4187|local\.ts|payload\.js|worker\.js/.test(u))).toBe(false)
})

test('invalid and unavailable preference storage fall back to English', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('coding-club:language', 'xx'))
  await page.goto('./#/help')
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new Error('storage blocked')
      },
    })
  })
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await page.locator('.language-picker select').selectOption('id')
  await expect(page.getByRole('heading', { name: 'Bantuan dan pemecahan masalah' })).toBeVisible()
  await expect(page.locator('html')).toHaveAttribute('lang', 'id')
})
