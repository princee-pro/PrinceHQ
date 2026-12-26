import AxeBuilder from '@axe-core/playwright'
import { type BrowserContext, expect, test } from '@playwright/test'

// What the independent review S7-V found in the Control Room and in the
// preview, kept found (ADR-0030). Synthetic database only, like
// control-room.spec.ts.
test.skip(process.env.PREVIEW_TEST !== '1', 'needs a synthetic database and an owner account')
test.describe.configure({ mode: 'serial', timeout: 90_000 })

const owner = { email: 'preview-test@example.com', password: 'synthetic-Password-1' }
const RULES = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']
let context: BrowserContext
let headers: { Origin: string }

const idOf = async (collection: string, slug: string): Promise<number> => (await (await context.request.get(`/api/${collection}?where[slug][equals]=${slug}&depth=0&draft=true`)).json()).docs[0].id

test.beforeAll(async ({ browser, baseURL }) => {
  headers = { Origin: baseURL ?? '' }
  context = await browser.newContext({ baseURL: headers.Origin, viewport: { width: 1440, height: 900 } })
  await context.request.post('/api/users/first-register', { data: owner, headers })
  expect((await context.request.post('/api/users/login', { data: owner, headers })).status()).toBe(200)
})
test.afterAll(() => context.close())

for (const width of [390, 768, 1440]) {
  test(`every form can be used at ${width} px: all controls have a name, nothing is cut off`, async () => {
    const page = await context.newPage()
    await page.setViewportSize({ width, height: 844 })
    const paths = ['/admin/collections/credentials/create', `/admin/collections/projects/${await idOf('projects', 'demo-public-flagship')}`, `/admin/collections/notes/${await idOf('notes', 'demo-note-one')}`, '/admin/globals/contact', '/admin/collections/projects']
    for (const path of paths) {
      await page.goto(path, { waitUntil: 'networkidle' })
      const { violations } = await new AxeBuilder({ page }).withTags(RULES).analyze()
      expect(violations.filter(({ impact }) => impact === 'serious' || impact === 'critical').map(({ id, nodes }) => `${path}: ${id}: ${nodes[0].target}`)).toEqual([])
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), path).toBeLessThanOrEqual(0)
    }
    await page.close()
  })

  test(`the search opens where it can be seen at ${width} px, from the button and from the keyboard`, async () => {
    const page = await context.newPage()
    await page.setViewportSize({ width, height: 844 })
    await page.goto('/admin', { waitUntil: 'networkidle' })
    const box = page.getByRole('combobox', { name: 'Find a record, a setting or an action' })
    const button = page.getByRole('button', { name: 'Search the Control Room' })
    for (const open of [() => button.click(), () => page.keyboard.press('Control+k')]) {
      await open()
      await expect(box).toBeFocused()
      await expect(box).toBeInViewport()
      await box.fill('flagship two')
      await expect(page.getByRole('option', { name: /Demo Flagship Two/ }).first()).toBeInViewport()
      await page.keyboard.press('Escape')
      await expect(box).toBeHidden()
      await expect(button).toBeFocused()
    }
    await page.close()
  })
}

test('nobody is answered by Payload directly, on any address', async ({ request }) => {
  for (const path of ['projects', 'rooms', 'media', 'notes', 'credentials', 'experience', 'globals/contact', 'globals/home', `projects/${await idOf('projects', 'demo-public-flagship')}`]) {
    const answer = await request.get(`/api/${path}`)
    expect([path, answer.status() >= 400]).toEqual([path, true])
    expect([path, /synthetic/i.test(await answer.text())]).toEqual([path, false])
  }
  const picture = (await (await context.request.get('/api/media?limit=1&depth=0')).json()).docs[0]
  expect((await request.get(picture.url)).status()).toBeGreaterThanOrEqual(400)
})

test('a picture in a draft is seen in the preview, by the owner only, and the page is not remembered', async ({ request }) => {
  const picture = (await (await context.request.get('/api/media?where[filename][like]=essay&depth=0')).json()).docs[0]
  // A second picture, used nowhere.
  const file = await context.request.get(picture.url)
  const made = await context.request.post('/api/media', { headers, multipart: { file: { name: 'seen-in-a-draft.webp', mimeType: 'image/webp', buffer: await file.body() }, _payload: JSON.stringify({ alt: 'A synthetic picture of a draft', visibility: 'public' }) } })
  expect(made.status()).toBe(201)
  const { doc } = await made.json()
  const note = await (await context.request.post('/api/notes?draft=true', { headers, data: { title: 'A synthetic draft with a picture', slug: `draft-with-picture-${doc.id}`, kind: 'note', visibility: 'private', _status: 'draft', blocks: [{ blockType: 'figure', image: doc.id }] } })).json()

  const page = await context.newPage()
  await page.goto(`/api/preview?collection=notes&id=${note.doc.id}`)
  const shown = page.getByRole('img', { name: 'A synthetic picture of a draft' }).first()
  await shown.scrollIntoViewIfNeeded()
  await expect.poll(() => shown.evaluate((image) => (image as HTMLImageElement).naturalWidth)).toBeGreaterThan(0)
  const address = `/media/${doc.id}/original`
  expect((await context.request.get(address)).headers()['cache-control']).toBe('private, no-store')
  expect((await request.get(address)).status()).toBe(404)

  await page.waitForSelector('html[data-enhanced]')
  expect(await page.evaluate(() => localStorage.getItem('princehq.recent') ?? '')).not.toContain('synthetic draft with a picture')
  await page.goto('/api/preview/leave')
  await page.close()
  await context.request.delete(`/api/notes/${note.doc.id}`, { headers })
  await context.request.delete(`/api/media/${doc.id}`, { headers })
})

test('Ctrl S keeps a draft from inside a field, as the search says', async () => {
  const page = await context.newPage()
  const id = await idOf('notes', 'demo-note-one')
  await page.goto(`/admin/collections/notes/${id}`, { waitUntil: 'networkidle' })
  const title = page.locator('#field-title')
  const before = await title.inputValue()
  for (const words of [`${before} again`, before]) {
    await title.fill(words)
    await page.keyboard.press('Control+s')
    await expect.poll(async () => (await (await context.request.get(`/api/notes/${id}?draft=true&depth=0`)).json()).title).toBe(words)
  }
  await page.close()
})
