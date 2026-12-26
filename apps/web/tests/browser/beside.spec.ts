import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

// Editing beside the page (ADR-0034): he writes, the page follows, visitors
// see nothing of it. Synthetic database only, like preview.spec.ts.
test.skip(process.env.PREVIEW_TEST !== '1', 'needs a synthetic database and an owner account')
test.describe.configure({ timeout: 60_000 })

const owner = { email: 'preview-test@example.com', password: 'synthetic-Password-1' }

test('the page beside the form follows what he writes', async ({ browser, baseURL }) => {
  const origin = baseURL ?? ''
  const headers = { Origin: origin }
  const context = await browser.newContext({ baseURL: origin, viewport: { width: 1600, height: 950 } })
  await context.request.post('/api/users/first-register', { data: owner, headers })
  expect((await context.request.post('/api/users/login', { data: owner, headers })).status()).toBe(200)
  const found = await (await context.request.get('/api/projects?where[slug][equals]=demo-flagship-two&depth=0')).json()
  const project = found.docs[0]
  const versions = async (text: string) =>
    (await (await context.request.get(`/api/projects/versions?where[and][0][parent][equals]=${project.id}&where[and][1][version.summary][contains]=${encodeURIComponent(text)}&limit=1&depth=0`)).json()).totalDocs as number

  const page = await context.newPage()
  await page.goto(`/admin/collections/projects/${project.id}`)
  await page.getByRole('button', { name: 'Edit beside the page' }).click()
  const beside = page.getByRole('region', { name: 'The page' })
  const site = page.frameLocator('iframe[data-shown]')
  await expect(site.getByRole('heading', { level: 1 })).toBeVisible({ timeout: 20_000 })

  // Two pauses: both are on the page, and together they are one version.
  const mark = `Written beside ${Date.now()}`
  // The Control Room remembers the last tab.
  await page.getByRole('button', { name: 'The project', exact: true }).click()
  const summary = page.locator('#field-summary')
  await summary.fill(mark)
  await expect(site.getByText(mark).first()).toBeVisible({ timeout: 20_000 })
  await expect(beside.getByRole('status').first()).toHaveText('Draft kept. Visitors do not see it.')
  await summary.fill(`${mark}, and more`)
  await expect(site.getByText(`${mark}, and more`).first()).toBeVisible({ timeout: 20_000 })
  await expect.poll(() => versions(mark)).toBe(1)

  const visitor = await browser.newContext({ baseURL: origin })
  const theirs = await visitor.newPage()
  const answer = await theirs.goto('/projects/demo-flagship-two')
  await expect(theirs.getByText(mark)).toHaveCount(0)
  // Nobody else may put a page in a frame.
  expect(answer?.headers()['x-frame-options']).toBe('DENY')
  expect(answer?.headers()['content-security-policy']).toContain("frame-ancestors 'none'")
  await visitor.close()

  // A click on a part of the page opens it in the form.
  const part = site.locator('[id^="exhibit-"]').first()
  if (await part.count()) {
    await part.click({ position: { x: 4, y: 4 } })
    await expect(page.locator('[id^="blocks-row-"]:focus-within')).toHaveCount(1)
  }

  await beside.getByRole('button', { name: 'Phone' }).click()
  await expect(beside.locator('iframe[data-shown]')).toHaveCSS('width', '390px')
  const axe = await new AxeBuilder({ page }).include('.phq-beside').exclude('iframe').analyze()
  expect(axe.violations).toEqual([])

  await beside.getByRole('button', { name: 'Close the page' }).click()
  await expect(beside).toHaveCount(0)
  await context.request.patch(`/api/projects/${project.id}`, { data: { summary: project.summary, _status: 'published' }, headers })
  await context.close()
})
