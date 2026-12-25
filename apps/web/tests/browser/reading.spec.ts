import AxeBuilder from '@axe-core/playwright'
import { expect, type Page, test } from '@playwright/test'

import { openPage } from './support'

// Reading, comparing, and the exhibits of the design studies (S7-D, ADR-0028).

const ARTICLE = '/writing/demo-note-one'
const EXHIBITS = '/projects/demo-flagship-two/demo-exhibits'
const lab = (name: string) => `[data-lab="${name}"]`
const attributes = (page: Page) => page.evaluate(() => ({ text: document.documentElement.dataset.text, still: 'still' in document.documentElement.dataset, motion: document.documentElement.dataset.motion }))
const size = (page: Page) => page.locator('article p').nth(1).evaluate((element) => parseFloat(getComputedStyle(element).fontSize))

test('an article: its parts lead to their places, its picture is there, and it can be printed', async ({ browser }) => {
  const { page, close } = await openPage(browser, 1440, ARTICLE)
  await page.waitForSelector('html[data-enhanced]')
  await expect(page.getByText('minutes to read')).toBeVisible()
  const contents = page.getByRole('navigation', { name: 'Contents' })
  await contents.getByRole('link', { name: 'What was found (synthetic)' }).click()
  await expect(page).toHaveURL(/#what-was-found-synthetic$/)
  await expect(page.getByRole('heading', { name: 'What was found (synthetic)' })).toBeInViewport()

  const picture = page.getByRole('img', { name: /twelve bars/ })
  await picture.scrollIntoViewIfNeeded()
  await expect.poll(() => picture.evaluate((image) => (image as HTMLImageElement).naturalWidth)).toBeGreaterThan(300)
  await picture.click()
  const full = page.getByRole('dialog', { name: /At full size/ })
  await expect(full).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(full).toBeHidden()
  await expect(page.getByRole('button', { name: 'Print it' })).toBeVisible()
  await close()
})

test('projects side by side without a script: a form, an address, an answer', async ({ browser }) => {
  const { page, close } = await openPage(browser, 1440, '/projects/compare', { javaScriptEnabled: false })
  await page.getByLabel('The first').selectOption({ label: 'Demo Flagship (synthetic)' })
  await page.getByLabel('The second').selectOption({ label: 'Demo Flagship Two (synthetic)' })
  await page.getByRole('button', { name: 'Compare' }).click()
  await expect(page).toHaveURL(/a=demo-public-flagship&b=demo-flagship-two/)
  await expect(page.getByRole('heading', { level: 2, name: /^Both call on/ })).toBeVisible()
  await expect(page.getByRole('heading', { level: 3, name: 'Where it stands' })).toBeVisible()
  // Something unknown in the address is no error and no answer.
  await page.goto('/projects/compare?a=demo-public-flagship&b=demo-private-project')
  await expect(page.getByRole('heading', { level: 2 })).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Compare' })).toBeVisible()
  await close()
})

test('reading comfort: chosen once, kept on every page from its first paint, and undone', async ({ browser }) => {
  const { page, close } = await openPage(browser, 1440, ARTICLE)
  await page.waitForSelector('html[data-enhanced]')
  const before = await size(page)
  const opener = page.getByRole('contentinfo').getByRole('button', { name: 'Reading comfort' })
  await opener.focus()
  await page.keyboard.press('Enter')
  const panel = page.getByRole('dialog', { name: 'Reading comfort' })
  await expect(panel).toBeVisible()
  expect((await new AxeBuilder({ page }).include('dialog[data-comfort]').analyze()).violations.filter(({ impact }) => impact === 'serious' || impact === 'critical')).toEqual([])
  await panel.getByRole('radio', { name: 'Largest' }).check()
  await panel.getByRole('radio', { name: 'Stronger' }).check()
  await panel.getByRole('radio', { name: 'None' }).check()
  expect(await size(page)).toBeCloseTo(before * 1.3, 1)
  await page.keyboard.press('Escape')
  await expect(opener).toBeFocused()

  // On another page it is there before anything of the module runs.
  await page.route('**/enhance/index.js', (route) => route.abort())
  await page.goto('/about')
  expect(await attributes(page)).toEqual({ text: 'largest', still: true, motion: 'off' })
  expect(await page.context().cookies()).toEqual([])
  await page.unroute('**/enhance/index.js')

  // From the search, and back to how it was designed.
  await page.goto(ARTICLE)
  await page.waitForSelector('html[data-enhanced]')
  await page.keyboard.press('Control+k')
  await page.getByRole('combobox').fill('text size')
  await page.getByRole('option', { name: /Make this easier to read/ }).click()
  await expect(panel).toBeVisible()
  await expect(panel.getByRole('radio', { name: 'Largest' })).toBeChecked()
  await panel.getByRole('button', { name: 'As it was designed' }).click()
  await expect.poll(() => size(page)).toBe(before)
  await panel.getByRole('button', { name: 'Done' }).click()
  await expect(panel).toBeHidden()
  expect(await page.evaluate(() => localStorage.getItem('princehq-comfort'))).toBeNull()
  await close()
})

for (const width of [320, 390, 768, 1024, 1440] as const) {
  test(`the largest text and the widest lines still fit ${width} px`, async ({ browser }) => {
    const { page, close } = await openPage(browser, width === 1024 ? 768 : width, '/')
    if (width === 1024) await page.setViewportSize({ width: 1024, height: 768 })
    await page.evaluate(() => localStorage.setItem('princehq-comfort', JSON.stringify({ text: 'largest', lines: 'wide', contrast: 'more' })))
    for (const path of ['/', ARTICLE, '/projects', '/projects/compare?a=demo-public-flagship&b=demo-flagship-two', EXHIBITS, '/contact', '/colophon']) {
      await page.goto(path)
      await page.waitForSelector('html[data-enhanced][data-text="largest"]')
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), path).toBeLessThanOrEqual(0)
      // The header stays one line high.
      expect(await page.locator('header[data-header]').evaluate((element) => element.getBoundingClientRect().height), path).toBeLessThanOrEqual(80)
      // And the name on it can be read.
      expect(await page.locator('header[data-header] a').first().evaluate((element) => [...element.querySelectorAll('span')].some((span) => span.scrollWidth - span.clientWidth > 1)), path).toBe(false)
    }
    await close()
  })
}

/** What the exhibit says before anything is touched, a move, and what it must say then. */
const STUDIES: { name: string; first: string; move: (page: Page, name: string) => Promise<void>; then: string }[] = [
  { name: 'marketpulse-gap', first: 'It was 880', move: (page, name) => page.locator(lab(name)).getByRole('radio', { name: 'There was nothing on sale' }).check(), then: 'nobody could buy anything' },
  { name: 'impactlab-anyway', first: 'so 5 are left', move: (page, name) => page.locator(lab(name)).getByRole('checkbox').check(), then: 'I would not use it' },
  { name: 'retailsignal-clever', first: 'by heart', move: (page, name) => page.locator(lab(name)).getByRole('slider').press('Home'), then: 'too simple' },
  { name: 'flowdesk-message', first: 'nobody will ever know', move: (page, name) => page.locator(lab(name)).getByRole('checkbox').check(), then: 'it finds a note' },
  { name: 'veritylab-silence', first: 'answers 9 of 12', move: (page, name) => page.locator(lab(name)).getByRole('slider').press('End'), then: 'answers nothing' },
  { name: 'doculens-place', first: '61% sure', move: (page, name) => page.locator(lab(name)).getByRole('checkbox').uncheck(), then: 'nobody has to look' },
  { name: 'visioninspect-light', first: 'It saw dark', move: (page, name) => page.locator(lab(name)).getByRole('radio', { name: 'darker than the spots around it' }).check(), then: 'the shadow does not fool it' },
  { name: 'linguabridge-mixed', first: 'Do you want to pay', move: (page, name) => page.locator(lab(name)).getByRole('checkbox').check(), then: 'One sentence, two languages' },
]

test('the design studies: the page says the same with and without scripts, and answers a hand', async ({ browser }) => {
  const plain = await openPage(browser, 1440, EXHIBITS, { javaScriptEnabled: false })
  const said: Record<string, string | null> = {}
  for (const { name, first } of STUDIES) {
    const status = plain.page.locator(lab(name)).getByRole('status')
    await expect(status, name).toContainText(first)
    said[name] = await status.textContent()
  }
  await plain.close()

  const { page, close } = await openPage(browser, 1440, EXHIBITS)
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  for (const { name, move, then } of STUDIES) {
    await expect(page.locator(`${lab(name)}[data-live]`), name).toHaveCount(1)
    const status = page.locator(lab(name)).getByRole('status')
    expect(await status.textContent(), name).toBe(said[name])
    await move(page, name)
    await expect(status, name).toContainText(then)
  }
  expect(errors).toEqual([])
  await close()
})
