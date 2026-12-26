import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

import { openPage } from './support'

// The search palette (S1 section 2, S1-V finding 1): Ctrl+K, typing, arrows,
// Enter, Escape and focus return; the index is fetched again on every open,
// one request at a time, and nothing an earlier open knew is offered before
// the server has confirmed it (S7-V).

const INDEX_PATH = '/search-index.json'

function countIndexRequests(page: Page): string[] {
  const seen: string[] = []
  page.on('request', (request) => {
    if (new URL(request.url()).pathname === INDEX_PATH) seen.push(request.url())
  })
  return seen
}

test('Ctrl+K, typing, arrows and Enter open a result', async ({ browser }) => {
  const { page, close } = await openPage(browser, 1440)
  await page.waitForSelector('html[data-enhanced]')
  const index = (await (await page.request.get(INDEX_PATH)).json()) as { entries: { title: string; url: string }[] }
  const word = index.entries.find((entry) => entry.title.length > 3)?.title.split(/\s+/)[0] ?? ''
  expect(word).not.toBe('')

  await page.keyboard.press('Control+K')
  const dialog = page.locator('dialog[data-palette]')
  const input = dialog.locator('[data-palette-input]')
  await expect(dialog).toBeVisible()
  await expect(input).toBeFocused()

  await input.fill(word)
  const options = dialog.locator('[data-option]')
  await expect(options.first()).toBeVisible()
  await expect(options.first()).toHaveAttribute('aria-selected', 'true')
  if ((await options.count()) > 1) {
    await input.press('ArrowDown')
    await expect(options.nth(1)).toHaveAttribute('aria-selected', 'true')
    await expect(input).toHaveAttribute('aria-activedescendant', (await options.nth(1).getAttribute('id')) ?? '')
    await input.press('ArrowUp')
    await expect(options.first()).toHaveAttribute('aria-selected', 'true')
  }
  const target = (await options.first().getAttribute('href')) ?? ''
  await input.press('Enter')
  await expect(page).toHaveURL(new RegExp(`${target.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`))
  await close()
})

test('Escape closes the palette and returns focus to Search', async ({ browser }) => {
  const { page, close } = await openPage(browser, 1440)
  await page.waitForSelector('html[data-enhanced]')
  const opener = page.locator('[data-header] [data-palette-open]')
  await opener.click()
  const dialog = page.locator('dialog[data-palette]')
  await expect(dialog).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(opener).toBeFocused()
  await close()
})

test('every open fetches the index again, one request at a time, and offers nothing the server has not confirmed', async ({
  browser,
}) => {
  const { page, close } = await openPage(browser, 1440)
  await page.waitForSelector('html[data-enhanced]')
  const requests = countIndexRequests(page)
  // Every response is held back for a while, so the checks can see a load in progress.
  await page.route(`**${INDEX_PATH}`, async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 1_000))
    await route.continue()
  })
  const dialog = page.locator('dialog[data-palette]')
  const options = dialog.locator('[data-option]')
  const status = dialog.locator('[data-palette-status]')

  // First open: the pages of the site are there at once, and are searched at once.
  await page.keyboard.press('Control+K')
  await expect(options.first()).toBeVisible({ timeout: 500 })
  await expect(dialog).toHaveAttribute('data-reading', '')
  await page.keyboard.type('proj')
  await expect(status).toHaveText('Reading everything published here…', { timeout: 500 })
  await expect(options.first()).toHaveAttribute('href', '/projects', { timeout: 500 })
  await expect(dialog.locator('[data-waiting]')).toHaveCount(3, { timeout: 500 })
  await page.keyboard.press('Escape')
  // Closed and opened again while the first request is still out: no second request.
  await page.keyboard.press('Escape')
  await page.keyboard.press('Control+K')
  await expect(dialog).not.toHaveAttribute('data-reading', '')
  expect(requests).toHaveLength(1)

  // Opened again a while after it arrived: a new request, and until it is
  // answered only the pages of the menu, because a record may be gone by now.
  await page.keyboard.press('Escape')
  await page.waitForTimeout(1_600)
  await page.keyboard.press('Control+K')
  await expect.poll(() => requests.length, { timeout: 500 }).toBe(2)
  await expect(options.first()).toBeVisible({ timeout: 500 })
  await page.keyboard.type('demo flagship')
  await expect(status).toHaveText('Reading everything published here…', { timeout: 500 })
  expect(await options.filter({ hasText: 'Demo Flagship' }).count()).toBe(0)
  await expect(status).toHaveText(/results/)
  await expect(options.filter({ hasText: 'Demo Flagship' }).first()).toBeVisible()
  await close()
})

test('when the index cannot be read, the pages still answer, and trying again brings the rest', async ({ browser }) => {
  const { page, close } = await openPage(browser, 1440)
  await page.waitForSelector('html[data-enhanced]')
  let broken = true
  await page.route(`**${INDEX_PATH}`, (route) => (broken ? route.fulfill({ status: 500, body: '' }) : route.continue()))
  await page.keyboard.press('Control+K')
  await page.keyboard.type('education')
  const dialog = page.locator('dialog[data-palette]')
  await expect(dialog.locator('[data-palette-status]')).toContainText('the rest could not be read')
  await expect(dialog.locator('[data-option]').first()).toHaveAttribute('href', '/education')
  broken = false
  await dialog.getByRole('button', { name: 'Try again' }).click()
  await expect(dialog.locator('[data-palette-filters]')).toBeVisible()
  await expect(dialog.getByRole('button', { name: 'Try again' })).toBeHidden()
  await expect(dialog.locator('[data-palette-input]')).toBeFocused()
  await close()
})

test('the panel says what the line does not, and leads on', async ({ browser }) => {
  const { page, close } = await openPage(browser, 1440)
  await page.waitForSelector('html[data-enhanced]')
  await page.keyboard.press('Control+K')
  await page.keyboard.type('demo flagship two')
  const dialog = page.locator('dialog[data-palette]')
  const panel = dialog.getByRole('complementary', { name: 'About the chosen result' })
  await expect(panel).toBeVisible()
  const title = (await dialog.locator('[aria-selected="true"] [data-option-title]').textContent()) ?? ''
  await expect(panel).not.toContainText(title)
  await panel.getByRole('link', { name: 'Every block of a room' }).click()
  await expect(page).toHaveURL(/\/projects\/demo-flagship-two\/[\w-]+$/)
  await expect(dialog).toBeHidden()
  await close()
})

test('the fallback link to full search is at least 44 px high', async ({ browser }) => {
  const { page, close } = await openPage(browser, 390)
  await page.waitForSelector('html[data-enhanced]')
  await page.keyboard.press('Control+K')
  const fallback = page.locator('[data-palette-fallback]')
  await expect(fallback).toBeVisible()
  const box = await fallback.boundingBox()
  expect(box?.height ?? 0).toBeGreaterThanOrEqual(44)
  await close()
})

test('filters keep one kind of result, a miss offers a way on, and the last pages are remembered on the device only', async ({ browser }) => {
  const { page, close } = await openPage(browser, 1440, '/projects/demo-public-flagship')
  await page.waitForSelector('html[data-enhanced]')
  await page.goto('/about')
  await page.waitForSelector('html[data-enhanced]')
  await page.keyboard.press('/')
  const dialog = page.locator('dialog[data-palette]')
  await expect(dialog.getByText('Read last, on this device')).toBeVisible()
  await expect(dialog.getByRole('group', { name: 'Read last, on this device' }).locator('[data-option]').first()).toHaveAttribute('href', '/projects/demo-public-flagship')

  const input = dialog.locator('[data-palette-input]')
  await input.fill('demo')
  await expect(dialog.locator('[data-palette-preview]')).toBeVisible()
  await dialog.getByRole('button', { name: /^Projects/ }).click()
  await expect(dialog.locator('[data-group-label]')).toHaveText(['Projects'])
  await expect(input).toBeFocused()
  await input.press('Alt+ArrowLeft')
  expect(await dialog.locator('[data-group-label]').count()).toBeGreaterThanOrEqual(1)

  await input.fill('zzzzqq')
  await expect(dialog.getByText('Nothing here matches')).toBeVisible()
  await close()
})

test('axe: the open palette has no serious or critical violation', async ({ browser }) => {
  for (const width of [390, 1440] as const) {
    const { page, close } = await openPage(browser, width)
    await page.waitForSelector('html[data-enhanced]')
    await page.keyboard.press('Control+K')
    for (const query of ['', 'demo', 'zzzzqq']) {
      await page.locator('[data-palette-input]').fill(query)
      await page.waitForTimeout(300)
      const results = await new AxeBuilder({ page }).include('dialog[data-palette]').analyze()
      expect(results.violations.filter(({ impact }) => impact === 'serious' || impact === 'critical').map(({ id, nodes }) => [id, nodes[0].html.slice(0, 160)]), `“${query}” at ${width}`).toEqual([])
    }
    await close()
  }
})
