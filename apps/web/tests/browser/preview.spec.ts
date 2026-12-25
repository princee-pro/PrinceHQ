import { expect, test } from '@playwright/test'

// The owner's preview from end to end (ADR-0022). It needs an owner account and
// saves a draft, so it runs only against a synthetic database, when asked:
//   the server with ADMIN_HOSTS=localhost:3100
//   PREVIEW_TEST=1 pnpm test:browser preview.spec.ts
test.skip(process.env.PREVIEW_TEST !== '1', 'needs a synthetic database and an owner account')

const owner = { email: 'preview-test@example.com', password: 'synthetic-Password-1' }
// New in every run: a draft left behind and published by another test would look like a leak.
const CHANGE = `A synthetic change nobody else sees ${Date.now()}`

test('the owner sees a saved change on the real page, and nobody else does', async ({ browser, baseURL }) => {
  const origin = baseURL ?? ''
  const context = await browser.newContext({ baseURL: origin, extraHTTPHeaders: { Origin: origin } })
  await context.request.post('/api/users/first-register', { data: owner })
  expect((await context.request.post('/api/users/login', { data: owner })).status()).toBe(200)
  const { docs } = await (await context.request.get('/api/projects?where[slug][equals]=demo-flagship-two&depth=0')).json()
  const id = docs[0].id
  await context.request.patch(`/api/projects/${id}?draft=true`, { data: { summary: CHANGE, _status: 'draft' } })

  const page = await context.newPage()
  await page.setExtraHTTPHeaders({})
  await page.goto(`/api/preview?collection=projects&id=${id}`)
  await expect(page).toHaveURL(/\/projects\/demo-flagship-two$/)
  await expect(page.getByText(CHANGE).first()).toBeVisible()
  await expect(page.getByRole('complementary', { name: 'Preview' })).toContainText('Only you see this')
  const own = await page.reload()
  expect(own?.headers()['cache-control']).toContain('no-store')

  // The cookies of the preview are worth nothing without the session.
  const cookies = (await context.cookies()).filter(({ name }) => name !== 'payload-token')
  const visitor = await browser.newContext({ baseURL: origin })
  await visitor.addCookies(cookies)
  const theirs = await visitor.newPage()
  await theirs.goto('/projects/demo-flagship-two')
  await expect(theirs.getByText(CHANGE)).toHaveCount(0)
  await expect(theirs.getByRole('complementary', { name: 'Preview' })).toHaveCount(0)
  expect((await theirs.goto(`/api/preview?collection=projects&id=${id}`))?.status()).toBe(404)

  await page.getByRole('link', { name: 'Leave preview' }).click()
  await expect(page).toHaveURL(/\/projects\/demo-flagship-two$/)
  await expect(page.getByText(CHANGE)).toHaveCount(0)
  await visitor.close()
  // Nothing is left waiting for the next test to publish.
  await context.request.patch(`/api/projects/${id}`, { data: { summary: docs[0].summary, _status: 'published' } })
  await context.close()
})
