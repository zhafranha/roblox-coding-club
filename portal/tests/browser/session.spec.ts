import { test, expect } from '@playwright/test'
import { emptyProgress } from '../../src/progress/storage'

const progress = 'coding-club:roblox-coding-club:progress'
const session = './#/schedule/week-01/weekly-session'
test.beforeEach(() => {
  test.skip(test.info().project.name === 'dev', 'Synthetic fixture contains no live session')
})
test('Home filters use existing progress, preserve order, language and the backup record', async ({
  page,
}) => {
  const saved = JSON.stringify({
    ...emptyProgress(),
    completedIds: ['w1-game-loop', 'w1-compare'],
    checklist: { 'w1-hello-1': true },
    reflections: { 'w1-plan-1': 'A draft' },
  })
  await page.goto('./')
  await page.evaluate(([k, v]: [string, string]) => localStorage.setItem(k, v), [
    progress,
    saved,
  ] as [string, string])
  await page.reload()
  const tabs = page.getByRole('tab')
  const rows = page.locator('.weekly-filters .activity-title strong')
  await expect(tabs).toHaveText(['All (11)', 'Not Started (7)', 'In Progress (3)', 'Completed (1)'])
  await expect(tabs.first()).toHaveAttribute('aria-selected', 'true')
  await expect(rows).toHaveCount(11)
  await tabs.first().focus()
  await page.keyboard.press('ArrowRight')
  await expect(tabs.nth(1)).toBeFocused()
  await expect(rows).toHaveCount(7)
  await page.keyboard.press('ArrowRight')
  await expect(rows).toHaveText([
    'Your First Script',
    'Operators and Conditions',
    'Mechanic Design',
  ])
  await page.reload()
  await expect(tabs.nth(2)).toHaveAttribute('aria-selected', 'true')
  await expect(page.getByRole('heading', { name: 'Upcoming Assignments' })).toBeVisible()
  await expect(page.locator('main a[href="#/assignments/w1-mission"]')).toBeVisible()
  await expect(page.getByRole('link', { name: 'View Session' })).toBeVisible()
  await page.locator('.language-picker select').selectOption('id')
  await expect(tabs).toHaveText([
    'Semua (11)',
    'Belum dimulai (7)',
    'Sedang dikerjakan (3)',
    'Selesai (1)',
  ])
  await expect(tabs.nth(2)).toHaveAttribute('aria-selected', 'true')
  await expect(page.getByRole('heading', { name: 'Aktivitas Mingguan' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Tugas Mendatang' })).toBeVisible()
  await tabs.last().click()
  await expect(rows).toHaveCount(1)
  await page.locator('.language-picker select').selectOption('en')
  await expect(rows).toHaveText(['How Games Work'])
  expect(await page.evaluate((k) => localStorage.getItem(k), progress)).toBe(saved)
})
test('empty filter resets, progress changes update counts, session stays locked and optional', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 820 })
  await page.goto('./')
  const tabs = page.getByRole('tab')
  await expect(page.getByRole('heading', { name: 'Weekly Activities' })).toBeVisible()
  await tabs.last().click()
  await page.getByRole('button', { name: 'Show all activities' }).click()
  await expect(tabs.first()).toBeFocused()
  await page.locator('.weekly-filters .activity-row').first().click()
  await page.getByRole('radio').nth(1).check()
  await page.getByRole('button', { name: 'Check answer' }).click()
  await page.goBack()
  await expect(tabs.last()).toHaveText('Completed (1)')
  const read = () => page.evaluate((k) => localStorage.getItem(k), progress)
  const record = await read()
  await page.getByRole('link', { name: 'View Session' }).click()
  await page.reload()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Building a Smart Training Arena',
  )
  await expect(page.locator('.session-agenda li')).toHaveCount(5)
  await expect(page.locator('.session-key')).toContainText('Available after the live session.')
  await expect(page.locator('main pre, main code,.session-key a,.session-key button')).toHaveCount(
    0,
  )
  await page.locator('.language-picker select').selectOption('id')
  await expect(page.locator('.session-key')).toContainText('Panduan Pembahasan')
  await expect(page.getByText('Tersedia setelah sesi langsung selesai.')).toBeVisible()
  await expect(page.locator('h1')).toHaveText('Membangun Arena Latihan Pintar')
  expect(await read()).toBe(record)
  await page.locator('.language-picker select').selectOption('en')
  await page.goto('./#/schedule/week-01')
  await expect(page.locator('main .activity-row')).toHaveCount(12)
  await expect(page.locator('main')).toContainText('1 of 23 steps complete')
  await page.getByRole('link', { name: 'View Session' }).click()
  await expect(page).toHaveURL(new RegExp(session.slice(1) + '$'))
  await page.goto('./#/schedule/week-02/weekly-session')
  await expect(page.locator('h1')).toHaveText('Lesson unavailable')
})
