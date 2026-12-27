import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

// The credential library (ADR-0037), on the synthetic content of the seed.

const shown = '[data-panel][data-shown]'

test('the index can be arranged, searched and followed, and the address keeps it', async ({ page }) => {
  await page.goto('/credentials')
  const library = page.locator('[data-library][data-live]')
  await expect(library.locator(shown)).toHaveCount(1)
  const all = await library.locator('[data-panel]').count()

  await library.getByRole('radio', { name: 'Proof' }).check()
  await expect(page).toHaveURL(/by=proof/)
  const groups = library.locator('details')
  const counts = await groups.locator('summary > span:last-of-type').allTextContents()
  expect(counts.map(Number).reduce((sum, count) => sum + count, 0)).toBe(all)

  const row = library.locator('details[open] a[data-entry]').last()
  const id = await row.getAttribute('data-entry')
  await row.click()
  await expect(library.locator(shown)).toHaveAttribute('data-panel', id ?? '')
  await expect(page).toHaveURL(new RegExp(`by=proof#c-${id}$`))
  await expect(row).toHaveAttribute('aria-current', 'true')

  await page.reload()
  await expect(library.locator(shown)).toHaveAttribute('data-panel', id ?? '')
  await expect(library.getByRole('radio', { name: 'Proof' })).toBeChecked()

  const title = (await library.locator(`${shown} h3`).textContent()) ?? ''
  await library.getByRole('searchbox').fill(title)
  await expect(library.locator('details:not([hidden]) li:not([hidden]) > a[data-entry]')).not.toHaveCount(0)
  await library.getByRole('searchbox').fill('no such words at all')
  await expect(library.getByText('Nothing here has that word')).toBeVisible()
  await library.getByRole('searchbox').fill('')

  // The rail reveals with the scroll, so the colours are looked at once it stands.
  await page.waitForTimeout(800)
  expect((await new AxeBuilder({ page }).include('[data-library]').analyze()).violations).toEqual([])
})

test('on a phone the certificate opens under its row', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, viewport: { width: 390, height: 844 } })
  const page = await context.newPage()
  await page.goto('/credentials')
  await page.locator('[data-library][data-live]').waitFor()
  const group = page.locator('[data-library] details').first()
  if (!(await group.evaluate((element: HTMLDetailsElement) => element.open))) await group.locator('summary').click()
  await group.locator('a[data-entry]').first().click()
  await expect(group.locator(`li ${shown}`)).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0)

  // An open programme names its courses. Pressed there, a course opens under its own row, where it can be seen.
  const inside = page.locator(`${shown} a[data-entry]`)
  if ((await inside.count()) > 0) {
    const id = (await inside.first().getAttribute('data-entry')) ?? ''
    await inside.first().click()
    const panel = page.locator(`[data-panel="${id}"]`)
    await expect(panel).toBeVisible()
    await expect(panel.locator('h3')).toBeInViewport()
  }
  // The row he presses stays where it is, whatever closes above it.
  const last = page.locator('[data-library] details[open] li > a[data-entry]').last()
  await last.scrollIntoViewIfNeeded()
  const top = await last.evaluate((row) => row.getBoundingClientRect().top)
  await last.click()
  expect(Math.abs((await last.evaluate((row) => row.getBoundingClientRect().top)) - top)).toBeLessThan(4)
  await context.close()
})

test('without scripts it stands by programme, and a link opens its certificate', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 1280, height: 900 } })
  const page = await context.newPage()
  await page.goto('/credentials')
  await expect(page.locator('[data-panel]:visible')).toHaveCount(1)
  const row = page.locator('[data-library] details[open] a[data-entry]').last()
  const id = await row.getAttribute('data-entry')
  await row.click()
  await expect(page.locator('[data-panel]:visible')).toHaveAttribute('data-panel', id ?? '')
  await expect(page.locator('[data-panel]:visible')).toHaveCount(1)
  await context.close()
})
