import { expect, test, type Page } from '@playwright/test'

import { openPage, revealAll, VIEWPORTS, type Width } from './support'

// The homepage (ADR-0050) and the certificate on a credential page: no
// horizontal overflow, who he is on the first screen, the order and the
// grounds of the sections, no movement, and the pages without JavaScript. Run against the synthetic `dev` seed.

const WIDTHS = Object.keys(VIEWPORTS).map(Number) as Width[]
// What may scroll sideways within itself: a named region, and the row of section tabs (its links take the focus).
const SCROLL_REGION = '[role="region"][tabindex="0"], [role="group"][tabindex="0"], [data-shelf], [data-tabs] ul'
const INTRO = 'section[aria-labelledby="name"]'
/** A seeded course with a public certificate (src/seed/index.ts), and its programme. */
const CREDENTIAL = '/credentials/demo-course-one'
const PROGRAMME = '/credentials/demo-program'

/**
 * Content that sticks out sideways: past the viewport, or past the nearest
 * ancestor that clips or scrolls. Decorative layers (aria-hidden), visually
 * hidden text and the labelled scroll regions are left out.
 */
function sidewaysOverflow(page: Page): Promise<string[]> {
  return page.evaluate((scrollRegion) => {
    const name = (element: Element) =>
      `${element.tagName.toLowerCase()}${element.className && typeof element.className === 'string' ? `.${element.className.split(' ')[0]}` : ''} "${(element.textContent ?? '').trim().slice(0, 30)}"`
    const clipper = (element: Element): Element | null => {
      for (let parent = element.parentElement; parent && parent !== document.body; parent = parent.parentElement) {
        if (getComputedStyle(parent).overflowX !== 'visible') return parent
      }
      return null
    }
    const found: string[] = []
    for (const element of document.querySelectorAll('main *')) {
      if (element.closest('[aria-hidden="true"], dialog:not([open])') || element.closest(scrollRegion)) continue
      const content =
        [...element.childNodes].some((node) => node.nodeType === Node.TEXT_NODE && (node.textContent ?? '').trim() !== '') ||
        element.matches('img, svg, a[href], button, input, summary')
      if (!content) continue
      const box = element.getBoundingClientRect()
      if (box.width <= 1 || box.height <= 1) continue
      const clip = clipper(element)
      // Inside a 1-px clip: screen-reader text, never drawn (the visually hidden pattern).
      if (clip && clip.getBoundingClientRect().width <= 1 && clip.getBoundingClientRect().height <= 1) continue
      if (box.right > window.innerWidth + 1 || box.left < -1) found.push(`${name(element)} leaves the viewport`)
      if (clip && !clip.closest(scrollRegion)) {
        const edge = clip.getBoundingClientRect()
        if (box.right > edge.right + 1 || box.left < edge.left - 1) found.push(`${name(element)} is cut off by ${name(clip)}`)
      }
    }
    return found
  }, SCROLL_REGION)
}

for (const path of ['/', '/projects', '/projects/demo-public-flagship', CREDENTIAL, PROGRAMME]) {
  for (const width of WIDTHS) {
    test(`${path} at ${width} px: no horizontal overflow, on the page or inside its panels`, async ({ browser }) => {
      const { page, close } = await openPage(browser, width, path)
      await revealAll(page)
      const page_ = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, view: window.innerWidth }))
      expect(page_.scroll).toBeLessThanOrEqual(page_.view)
      expect(await sidewaysOverflow(page)).toEqual([])
      await close()
    })
  }
}

test.describe('the introduction', () => {
  for (const [width, height] of [[1366, 650], [1440, 900], [1920, 1080]] as const) {
    test(`at ${width} × ${height}: the name, the title, the words and every way on are in the first screen`, async ({ page }) => {
      await page.setViewportSize({ width, height })
      await page.goto('/')
      await expect(page.locator('#name')).toBeInViewport({ ratio: 1 })
      await expect(page.locator(`${INTRO} p`).nth(1)).toBeInViewport({ ratio: 1 })
      const ways = page.locator(`${INTRO} a[href]`)
      expect(await ways.count()).toBeGreaterThanOrEqual(3)
      for (const way of await ways.all()) await expect(way).toBeInViewport({ ratio: 1 })
      // The next section begins before the visitor has scrolled a screen.
      expect(await page.locator('#projects').evaluate((title) => title.getBoundingClientRect().top)).toBeLessThan(height * 1.05)
    })
  }

  test('the portrait is a picture beside the words: never larger than a third of the page, and only here', async ({ browser }) => {
    const { page, close } = await openPage(browser, 1440)
    const portrait = page.locator(`${INTRO} img`)
    await expect(portrait).toHaveCount(1)
    await expect(portrait).toHaveAccessibleName(/\S/)
    const box = await portrait.boundingBox()
    expect(box && box.width <= 320 && box.height <= 420).toBe(true)
    for (const path of ['/about', '/cv', '/contact']) {
      await page.goto(path)
      await expect(page.locator('main img'), path).toHaveCount(0)
    }
    await close()
  })

  test('at 390 px: the portrait, the name and the first action come before any scrolling', async ({ browser }) => {
    const { page, close } = await openPage(browser, 390)
    await expect(page.locator('#name')).toBeInViewport({ ratio: 1 })
    await expect(page.locator(`${INTRO} a[href]`).first()).toBeInViewport({ ratio: 1 })
    await close()
  })
})

test('the sections: their order and their grounds', async ({ browser }) => {
  const { page, close } = await openPage(browser, 1440)
  const sections = await page.locator('main section[aria-labelledby]').evaluateAll((all) => all.map((section) => section.getAttribute('aria-labelledby')))
  expect(sections).toEqual(['name', 'projects', 'research', 'capabilities', 'experience', 'education', 'recent', 'contact'])
  await close()
})

test.describe('the sections', () => {
  test('every project has a name that leads to it, and says in words how far it is', async ({ browser }) => {
    const { page, close } = await openPage(browser, 1440)
    const major = page.locator('section[aria-labelledby="projects"] li:has(h3)')
    expect(await major.count()).toBeGreaterThan(0)
    for (const project of await major.all()) {
      await expect(project.locator('h3 a')).toHaveAttribute('href', /^\/projects\//)
      await expect(project.locator('dt', { hasText: 'Status' })).toHaveCount(1)
      await expect(project.locator('dd').first()).toHaveText(/\S/)
    }
    await close()
  })

  test('a chart on the homepage is a finding: it leads to its publication', async ({ browser }) => {
    const { page, close } = await openPage(browser, 1440)
    const research = page.locator('section[aria-labelledby="research"]')
    expect(await research.locator('svg:visible').count()).toBeGreaterThan(0)
    await expect(research.locator('h3 a').first()).toHaveAttribute('href', /^\/research\//)
    await expect(research).toContainText('None of it is peer-reviewed')
    await close()
  })
})

// Colour and opacity may still change (a hover colour, for instance); nothing may move.
const MOTION = /^(transform|translate|rotate|scale|inset|top|left|right|bottom|all)$/

test('nothing moves under the pointer or on scroll, for any visitor', async ({ browser }) => {
  const { page, close } = await openPage(browser, 1440)
  await page.waitForSelector('html[data-enhanced]')
  await revealAll(page)
  await page.mouse.move(900, 400)
  await page.mouse.move(300, 700, { steps: 5 })
  await page.locator(`${INTRO} a[href]`).first().hover()
  const moved = await page.evaluate((motion) => {
    const moves = (animation: Animation) => {
      if (animation instanceof CSSTransition) return new RegExp(motion).test(animation.transitionProperty)
      const effect = animation.effect instanceof KeyframeEffect ? animation.effect : null
      return (effect?.getKeyframes() ?? []).some((frame) => Object.keys(frame).some((key) => new RegExp(motion).test(key)))
    }
    const running = document
      .getAnimations()
      .filter((animation) => animation.playState === 'running' && moves(animation))
      .map((animation) => (animation instanceof CSSTransition ? animation.transitionProperty : animation.id))
    return running
  }, MOTION.source)
  expect(moved).toEqual([])
  await close()
})

test.describe('the certificate on a credential page', () => {
  test('opens at full size in a dialog; Escape and Close both return focus to it', async ({ browser }) => {
    const { page, close } = await openPage(browser, 1440, CREDENTIAL)
    await page.waitForSelector('html[data-enhanced]')
    const link = page.locator('a[data-lightbox]')
    const dialog = page.locator('dialog#certificate-full')
    await expect(link.locator('img')).toHaveAccessibleName(/\S/)

    await link.click()
    await expect(dialog).toHaveAttribute('open', '')
    await expect(dialog).toHaveAccessibleName(/^The certificate for /)
    await page.keyboard.press('Escape')
    await expect(dialog).not.toHaveAttribute('open', '')
    await expect(link).toBeFocused()

    await link.focus()
    await page.keyboard.press('Enter')
    await expect(dialog).toHaveAttribute('open', '')
    // The whole certificate fits in the window.
    const [image, view] = await Promise.all([dialog.locator('img').boundingBox(), page.viewportSize()])
    expect(image && view && image.y >= 0 && image.y + image.height <= view.height).toBe(true)
    await dialog.getByRole('button', { name: 'Close' }).click()
    await expect(dialog).not.toHaveAttribute('open', '')
    await expect(link).toBeFocused()
    await close()
  })

  test('a programme lists its courses, with the certificate beside each course that has one', async ({ browser }) => {
    const { page, close } = await openPage(browser, 1440, PROGRAMME)
    const courses = page.locator('section[aria-labelledby="courses-title"] li')
    expect(await courses.count()).toBeGreaterThan(0)
    await expect(page.locator('section[aria-labelledby="courses-title"] li img')).not.toHaveCount(0)
    await close()
  })
})

test.describe('without JavaScript', () => {
  test('the homepage content is visible, Search goes to /search, the navigation is plain links', async ({ browser }) => {
    const { page, close } = await openPage(browser, 1440, '/', { javaScriptEnabled: false })
    expect(await page.locator('html[data-enhanced]').count()).toBe(0)
    for (const href of ['/projects', '/research', '/experience', '/education', '/writing', '/about', '/cv']) {
      await expect(page.locator(`[data-header] nav[aria-label="Main"] li > a[href="${href}"]`).first()).toBeVisible()
    }

    const search = page.locator('[data-header] [data-palette-open]')
    await expect(search).toHaveAttribute('href', '/search')
    await search.click()
    await expect(page).toHaveURL(/\/search$/)
    await expect(page.locator('h1')).toBeVisible()
    await close()
  })

  test('the certificate link opens the image itself', async ({ browser }) => {
    const { page, close } = await openPage(browser, 1440, CREDENTIAL, { javaScriptEnabled: false })
    const link = page.locator('a[data-lightbox]')
    const href = await link.getAttribute('href')
    expect(href).toMatch(/^\/media\/\d+\/original$/)
    const response = await page.request.get(href ?? '')
    expect(response.status()).toBe(200)
    expect(response.headers()['content-type']).toMatch(/^image\//)
    await close()
  })
})
