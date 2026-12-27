import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

// Guided tours (ADR-0038), on the synthetic content of the seed: a stop on a
// private page is in the record, and must not be on the way.

test('a tour goes along, can be left alone, and waits', async ({ page }) => {
  await page.goto('/tours/demo-hiring')
  await expect(page.locator('[data-tour-stop]')).toHaveCount(3)
  await expect(page.getByText('Nobody sees this stop')).toHaveCount(0)
  await page.waitForLoadState('networkidle')
  await page.getByRole('link', { name: /^Start the tour/ }).click()

  const bar = page.getByRole('complementary', { name: 'Guided tour' })
  await expect(page).toHaveURL(/\/projects\/demo-flagship-two$/)
  await expect(bar).toContainText('1 of 3')
  await expect(bar).toContainText('A synthetic project, from its top.')
  await expect(bar.getByRole('link', { name: 'Back', exact: true })).toBeHidden()
  await page.waitForTimeout(700)
  expect((await new AxeBuilder({ page }).include('[data-tour-bar]').analyze()).violations).toEqual([])

  await bar.getByRole('link', { name: 'Next: The proof' }).click()
  await expect(page).toHaveURL(/\/credentials#library$/)
  await expect(bar).toContainText('2 of 3')
  await expect(page.locator('[data-tour-here]')).toHaveCount(1)

  // Off the way: the site is his, and the tour waits.
  await page.goto('/contact')
  await expect(bar).toContainText('The tour waits for you at “The proof”.')
  await bar.getByRole('link', { name: 'Back to the tour' }).click()
  await expect(bar).toContainText('2 of 3')
  await bar.getByRole('link', { name: 'Next: Skills' }).click()
  await bar.getByRole('link', { name: 'Where it ends' }).click()
  await expect(page).toHaveURL(/\/tours\/demo-hiring#end$/)
  await expect(bar).toBeHidden()
  await expect(page.locator('[data-tour-stop][data-seen]')).toHaveCount(3)

  await page.locator('[data-tour-enter="1"]').click()
  await expect(bar).toContainText('2 of 3')
  await bar.getByRole('button', { name: 'Leave' }).click()
  await expect(bar).toBeHidden()
  await page.goto('/about')
  await page.waitForLoadState('networkidle')
  await expect(bar).toBeHidden()
})

test('the short way has the stops that belong to it', async ({ page }) => {
  await page.goto('/tours/demo-hiring')
  await page.waitForLoadState('networkidle')
  await page.getByRole('link', { name: /^Take the short way/ }).click()
  const bar = page.getByRole('complementary', { name: 'Guided tour' })
  await expect(bar).toContainText('1 of 2')
  await bar.getByRole('link', { name: 'Next: Skills' }).click()
  await expect(bar).toContainText('2 of 2')
})

test('the doors, the list and a tour read well, and work without scripts', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 390, height: 844 } })
  const page = await context.newPage()
  await page.goto('/')
  await page.getByRole('link', { name: 'I am testing' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('I am testing.')
  await expect(page.getByRole('complementary', { name: 'Guided tour' })).toBeHidden()
  await page.locator('[data-tour-enter="1"]').click()
  await expect(page).toHaveURL(/\/credentials#library$/)
  await context.close()
})

test.describe('arranged in the Control Room', () => {
  test.skip(process.env.PREVIEW_TEST !== '1', 'needs a synthetic database and an owner account')
  test.describe.configure({ timeout: 60_000 })

  test('a stop is chosen by the name of a page and of its part', async ({ browser, baseURL }) => {
    const headers = { Origin: baseURL ?? '' }
    const owner = { email: 'preview-test@example.com', password: 'synthetic-Password-1' }
    const context = await browser.newContext({ baseURL, viewport: { width: 1500, height: 950 } })
    await context.request.post('/api/users/first-register', { data: owner, headers })
    expect((await context.request.post('/api/users/login', { data: owner, headers })).status()).toBe(200)
    const { docs } = await (await context.request.get('/api/tours?where[slug][equals]=demo-reading&depth=0')).json()
    const page = await context.newPage()
    await page.goto(`/admin/collections/tours/${docs[0].id}`)
    await page.getByRole('button', { name: 'Show All' }).click()
    const stop = page.locator('.phq-stop').first()
    await stop.locator('.rs__control').first().click()
    await page.keyboard.type('Credentials')
    await page.locator('.rs__option', { hasText: /\/credentials$/ }).click()
    await stop.locator('.rs__control').nth(1).click()
    await page.locator('.rs__option', { hasText: 'The library' }).click()
    await page.getByRole('button', { name: 'Publish changes' }).click()
    await expect(page.getByText(/successfully/i).first()).toBeVisible()
    const visitor = await browser.newContext({ baseURL })
    expect(await (await visitor.request.get('/tours/demo-reading')).text()).toContain('href="/credentials#library"')
    await context.request.patch(`/api/tours/${docs[0].id}`, { data: { stops: docs[0].stops, _status: 'published' }, headers })
    await context.close()
  })
})

// A tour for any skill (ADR-0042): made from the records of the seed.
test('a skill has a tour that nobody wrote', async ({ page }) => {
  await page.goto('/tours')
  const first = page.locator('[data-skill-tours] a').first()
  await first.click()
  await expect(page).toHaveURL(/\/skills\/[a-z0-9-]+#way-title$/)
  const stops = page.locator('[data-tour-stop]')
  await expect(stops.first()).toBeVisible()
  const count = await stops.count()
  expect(count).toBeGreaterThanOrEqual(3)
  await page.waitForLoadState('networkidle')
  await page.getByRole('link', { name: /^Follow it through my work/ }).click()
  const bar = page.getByRole('complementary', { name: 'Guided tour' })
  for (let at = 1; at <= count; at++) {
    await expect(bar).toContainText(`${at} of ${count}`)
    expect((await page.request.get(page.url())).status()).toBe(200)
    await bar.getByRole('link', { name: at < count ? /^Next: / : 'Where it ends' }).click()
  }
  await expect(page).toHaveURL(/\/skills\/[a-z0-9-]+#end$/)
  await expect(page.locator('[data-tour-stop][data-seen]')).toHaveCount(count)
  await page.waitForTimeout(500)
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
})
