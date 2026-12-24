import { readFile } from 'node:fs/promises'

import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

import { openPage, revealAll } from './support'

// ADR-0024: a material says what it is before it is taken, the download is
// the file that was checked, and a reference can be copied.

const PAGE = '/projects/demo-flagship-two/demo-blocks'

test('a material is described, and its file is the one with the printed fingerprint', async ({ browser }) => {
  const { page, close } = await openPage(browser, 1440, PAGE)
  const material = page.locator('#material-demo-method')
  await expect(material.getByRole('heading', { level: 3 })).toHaveText('A synthetic method (synthetic)')
  await expect(material).toContainText('Synthetic edition 0.1')
  const [download] = await Promise.all([page.waitForEvent('download'), material.getByRole('link', { name: 'Download the notebook' }).click()])
  const bytes = await readFile(await download.path())
  expect(bytes.toString()).toContain('Seed data for local development.')
  const print = Buffer.from(await crypto.subtle.digest('SHA-256', bytes)).toString('hex')
  await material.getByText('Check the file you received').click()
  await expect(material.locator('code')).toHaveText(print)
  await close()
})

test('a material nobody checked has no download, on the page or by address', async ({ browser }) => {
  const { page, close } = await openPage(browser, 1440, PAGE)
  const material = page.locator('#material-demo-unchecked')
  await expect(material).toContainText('Not offered for download at the moment')
  await expect(material.getByRole('link')).toHaveCount(0)
  for (const slug of ['demo-unchecked', 'nothing', '..%2Fdemo-method']) expect((await page.request.get(`/downloads/${slug}`)).status(), slug).toBe(404)
  const response = await page.request.get('/downloads/demo-method')
  expect(response.headers()).toMatchObject({ 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' })
  expect(response.headers()['content-disposition']).toMatch(/^attachment; /)
  await close()
})

test('a reference names the page the reader is on, and copies', async ({ browser }) => {
  const { page, close } = await openPage(browser, 1440, PAGE)
  await page.context().grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.waitForSelector('html[data-enhanced]')
  const cite = page.locator('#material-demo-method details[data-cite]')
  await cite.getByText('Cite this').click()
  const words = `[Research notebook]. PrinceHQ. ${new URL(page.url()).origin}${PAGE}#material-demo-method`
  await expect(cite.locator('pre').first()).toContainText(words)
  await cite.getByRole('button', { name: 'Copy' }).first().click()
  await expect(cite.getByRole('button', { name: 'Copied' })).toBeVisible()
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain(words)
  await close()
})

test('the CV page offers the file the owner allows', async ({ browser }) => {
  const { page, close } = await openPage(browser, 1440, '/cv')
  const link = page.getByRole('link', { name: /^Download my CV/ })
  await expect(link).toHaveAttribute('href', '/downloads/demo-cv-file')
  await expect(link).toContainText('April 2025')
  const cv = page.getByRole('article', { name: /^CV of/ })
  await expect(cv.getByRole('region', { name: 'Selected projects' })).toContainText('A synthetic sentence for a synthetic CV.')
  await expect(cv).not.toContainText('Demo Flagship Two')
  // Printed, only the sheet is left.
  await page.emulateMedia({ media: 'print' })
  await expect(link).toBeHidden()
  await expect(cv).toBeVisible()
  await close()
})

for (const width of [390, 1440] as const) {
  test(`materials: no serious axe finding and no overflow at ${width} px`, async ({ browser }) => {
    const { page, close } = await openPage(browser, width, PAGE)
    await page.waitForSelector('html[data-enhanced]')
    for (const summary of await page.locator('#material-demo-method summary').all()) await summary.click()
    await revealAll(page)
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
    const { violations } = await new AxeBuilder({ page }).analyze()
    expect(violations.filter(({ impact }) => impact === 'serious' || impact === 'critical').map(({ id }) => id)).toEqual([])
    await close()
  })
}
