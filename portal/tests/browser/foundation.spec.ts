import { readFileSync } from 'node:fs'
import { courseSchema } from '../../src/content/schema'
import { test, expect } from '@playwright/test'
import { repositoryBase } from '../../tools/base.ts'
import AxeBuilder from '@axe-core/playwright'

test('repository assets, hash refresh, schedule, focus and unavailable routes', async ({
  page,
}, info) => {
  const errors: string[] = []
  const requests: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.url())
    requests.push(r.url())
  })
  await page.goto('./')
  await expect(page.locator('h1')).toContainText('Welcome')
  await expect
    .poll(() =>
      page.locator('.topbar img').evaluate((img) => (img as HTMLImageElement).naturalWidth),
    )
    .toBeGreaterThan(0)
  await expect(page.locator('main')).toHaveCSS('display', 'flex')
  await page.locator('.sidebar').getByText('Course Schedule').click()
  await expect(page.locator('main')).toBeFocused()
  await expect(page).toHaveTitle(/Course Schedule/)
  await expect(page.locator('.week-line')).toHaveCount(8)
  expect(new URL(page.url()).pathname).toBe(repositoryBase())
  expect(new URL(page.url()).hash).toBe('#/schedule')
  await page.reload()
  await expect(page.getByText('Publishing & Demo Day', { exact: true }).last()).toBeVisible()
  if (info.project.name !== 'dev') {
    const released = courseSchema
      .parse(JSON.parse(readFileSync('content/course.json', 'utf8')))
      .weeks.filter((w) => w.status === 'released')
    await expect(page.locator('.week-line .badge').getByText('Upcoming')).toHaveCount(
      8 - released.length,
    )
    await expect(page.locator('a.week-line')).toHaveCount(released.length)
  }
  await page.goto('./#/schedule/week-08/hidden')
  await expect(page.locator('h1')).toHaveText('Lesson unavailable')
  await page.reload()
  await expect(page.locator('h1')).toHaveText('Lesson unavailable')
  await page.getByRole('link', { name: 'View schedule' }).click()
  await page.goBack()
  await expect(page.locator('h1')).toHaveText('Lesson unavailable')
  expect(errors).toEqual([])
  if (info.project.name !== 'dev') {
    expect(requests.every((url) => url.startsWith(info.project.use.baseURL!))).toBe(true)
    for (const part of ['.svg', '.css', '.woff2'])
      expect(requests.some((url) => url.includes(part))).toBe(true)
  }
})
test('unknown version is preserved on reload at 320px', async ({ page }, info) => {
  await page.setViewportSize({ width: 320, height: 640 })
  await page.goto('./')
  const key =
    'coding-club:' +
    (info.project.name === 'dev' ? 'club-fixture' : 'roblox-coding-club') +
    ':progress'
  await page.evaluate((key) => localStorage.setItem(key, '{"version":99}'), key)
  await page.reload()
  await expect(page.getByText(/Unknown version preserved/)).toBeVisible()
  expect(await page.evaluate((key) => localStorage.getItem(key), key)).toBe('{"version":99}')
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await page.goto('./#/unknown')
  await expect(page.locator('h1')).toHaveText('Page unavailable')
})
test('pre-release production at five widths', async ({ page }, info) => {
  test.skip(info.project.name !== 'chromium')
  test.setTimeout(90000)
  for (const width of [1440, 1024, 768, 375, 320]) {
    await page.setViewportSize({ width, height: 950 })
    for (const route of [
      '',
      'schedule',
      'assignments',
      'resources',
      'progress',
      'help',
      'schedule/week-01',
    ]) {
      await page.goto('./#/' + route)
      await expect(page.locator('h1')).toBeVisible()
      await page.evaluate(() => document.fonts.ready)
      expect(await page.evaluate(() => document.documentElement.scrollWidth), route).toBe(width)
      if (route === '' || route === 'schedule')
        await page.screenshot({
          path: info.outputPath('core-' + (route || 'home') + '-' + width + '.png'),
          fullPage: true,
        })
      if (width === 1440 || width === 320) {
        const result = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
          .analyze()
        expect
          .soft(
            result.violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
            route,
          )
          .toEqual([])
      }
    }
  }
})

test('only the development server exposes the showcase', async ({ page }, info) => {
  await page.goto('./#/showcase/lesson')
  await page.reload()
  if (info.project.name === 'dev') {
    await expect(page.getByRole('heading', { name: 'Choosing stopping points' })).toBeVisible()
  } else {
    await expect(page.getByRole('heading', { name: 'Page unavailable' })).toBeVisible()
    await expect(page.locator('.workspace-demo')).toHaveCount(0)
  }
})
