import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

const screens = [
  'dashboard',
  'week',
  'lesson',
  'exercise',
  'progress',
  'resources',
  'components',
  'tokens',
]
const destination = (name: string) => './#/showcase' + (name === 'dashboard' ? '' : '/' + name)
test.describe('touch input', () => {
  test.use({ hasTouch: true, viewport: { width: 320, height: 640 } })
  test('navigate and change local examples without losing the page width', async ({ page }) => {
    await page.goto(destination('dashboard'))
    await page.getByRole('button', { name: 'Open navigation' }).tap()
    const drawer = page.getByRole('dialog')
    await drawer.getByRole('link', { name: 'Resources' }).tap()
    await expect(drawer).toBeHidden()
    await page.getByRole('searchbox').fill('no results')
    await expect(page.getByText('No matching resources')).toBeVisible()
    await page.getByRole('searchbox').clear()
    await page.getByRole('link', { name: /Route checklist/ }).tap()
    const check = page.getByRole('checkbox', { name: 'Label each stop' })
    await check.tap()
    await expect(check).toBeChecked()
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
  })
})
test('skip link and overlays support keyboard focus', async ({ page }, info) => {
  await page.setViewportSize({ width: 375, height: 900 })
  await page.goto('./#/showcase')
  const skip = page.getByText('Skip to content')
  await expect(skip).toBeAttached()
  await page.keyboard.press('Tab')
  await expect(skip).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('main')).toBeFocused()
  for (const name of ['Open navigation', 'About the preview']) {
    await page.getByRole('button', { name }).click()
    await expect(page.getByRole('dialog')).toBeVisible()
    if (name === 'Open navigation')
      await page.screenshot({ path: info.outputPath('drawer-375.png') })
    const result = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze()
    expect(result.violations.map((issue) => issue.id)).toEqual([])
    await page.keyboard.press('Escape')
  }
})

test('code copy sends the displayed text and reports denied access', async ({ page }) => {
  await page.goto('./#/showcase/exercise')
  const code = page.locator('pre code')
  await expect(code).toBeVisible()
  await page.evaluate(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: (source: string) => {
          if (document.body.dataset.copied) throw new Error('Permission denied')
          document.body.dataset.copied = source
        },
      },
    })
  })
  await page.getByRole('button', { name: 'Copy' }).click()
  await expect(page.getByRole('button', { name: 'Copied' })).toBeVisible()
  expect(await page.locator('body').getAttribute('data-copied')).toEqual(await code.textContent())
  await page.getByRole('button', { name: 'Copied' }).click()
  await expect(page.getByText('Copy failed')).toBeVisible()
})
for (const width of [1440, 375, 768, 1024, 320]) {
  test('layouts at ' + width + 'px', async ({ page }, info) => {
    await page.setViewportSize({ width, height: width === 1440 ? 960 : width >= 768 ? 1024 : 812 })
    for (const name of screens) {
      await page.goto(destination(name))
      await expect(page.locator('.workspace main h1')).toBeVisible()
      await page.evaluate(() => document.fonts.ready)
      await page.screenshot({
        path: info.outputPath(name + '-' + width + '.png'),
        fullPage: true,
        animations: 'disabled',
      })
      expect
        .soft(await page.evaluate(() => document.documentElement.scrollWidth), name)
        .toBeLessThanOrEqual(width)
      const problems = await page
        .locator(
          '.workspace :is(button,select,textarea,summary,label.choice,input:not([type="radio"],[type="checkbox"])):visible',
        )
        .evaluateAll((nodes) =>
          nodes
            .filter((n) => n.getBoundingClientRect().height < 43.9)
            .map((n) => n.outerHTML.slice(0, 80)),
        )
      expect.soft(problems, name).toEqual([])
    }
  })
}
for (const width of [375, 1440]) {
  test('axe checks at ' + width + 'px', async ({ page }) => {
    test.setTimeout(90000)
    await page.setViewportSize({ width, height: 900 })
    for (const name of screens) {
      await page.goto(destination(name))
      await expect(page.locator('.workspace main h1')).toBeVisible()
      await page.evaluate(() => document.fonts.ready)
      const { violations } = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze()
      expect
        .soft(
          violations.map((v) => [
            v.id,
            v.nodes.slice(0, 3).map((n) => [n.target, n.failureSummary]),
          ]),
          name,
        )
        .toEqual([])
    }
  })
}
