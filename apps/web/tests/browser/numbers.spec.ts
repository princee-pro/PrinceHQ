import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

// Every number with its proof (ADR-0047), and how a project changed
// (ADR-0046), on the synthetic content of the seed.

test('every number says what it rests on, and whether it can be checked', async ({ page }) => {
  await page.goto('/numbers')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Every number, with its proof.')
  const measured = page.locator('#measured').locator('xpath=ancestor-or-self::section[1]')
  await expect(measured.getByText('Demo days (synthetic)')).toBeVisible()
  await expect(measured.getByRole('link', { name: 'A synthetic report' }).first()).toHaveAttribute('href', 'https://example.com/report')
  await expect(measured.getByText('The document is private').first()).toBeVisible()
  await expect(page.getByText('A synthetic number nobody has')).toBeVisible()
  await page.waitForTimeout(500)
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
})

test('a history moves from the first version to today, and is whole without scripts', async ({ page, browser, baseURL }) => {
  await page.goto('/search?q=synthetic+third+part')
  const href = await page.locator('main a[href*="/projects/"]').first().getAttribute('href')
  const path = (href ?? '').split('#')[0]
  await page.goto(path)
  const history = page.locator('[data-history]')
  await expect(history).toHaveAttribute('data-at', '3')
  await expect(history.locator('[data-history-step]:visible')).toHaveCount(1)
  await history.getByRole('button', { name: 'Earlier' }).click()
  await expect(history).toHaveAttribute('data-at', '2')
  await expect(history.getByText('Somebody synthetic asked for it.')).toBeVisible()
  await history.locator('[data-history-range]').press('Home')
  await expect(history).toHaveAttribute('data-at', '1')
  await expect(history.getByRole('button', { name: 'Earlier' })).toBeDisabled()
  await history.getByRole('link', { name: /Today/ }).click()
  await expect(history).toHaveAttribute('data-at', '3')
  // The drawing says in words what it shows.
  await expect(history.getByRole('row', { name: /An old part/ })).toContainText('taken out')
  expect((await new AxeBuilder({ page }).include('[data-history]').analyze()).violations).toEqual([])

  const context = await browser.newContext({ baseURL, javaScriptEnabled: false })
  const plain = await context.newPage()
  await plain.goto(path)
  await expect(plain.locator('[data-history-step]:visible')).toHaveCount(3)
  await expect(plain.getByRole('button', { name: 'Earlier' })).toHaveCount(0)
  await context.close()
})
