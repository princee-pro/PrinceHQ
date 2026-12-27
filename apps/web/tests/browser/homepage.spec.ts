import { expect, test, type Page } from '@playwright/test'

import { openPage, revealAll, VIEWPORTS, type Width } from './support'

// The homepage (ADR-0049) and the certificate on a credential page: no
// horizontal overflow, the opening and its seam, the order and the grounds of
// the sections, reduced motion and the pages without JavaScript. Run against the synthetic `dev` seed.

const WIDTHS = Object.keys(VIEWPORTS).map(Number) as Width[]
// What may scroll sideways within itself: a named region, and the row of section tabs (its links take the focus).
const SCROLL_REGION = '[role="region"][tabindex="0"], [role="group"][tabindex="0"], [data-shelf], [data-tabs] ul'
const HERO = 'section[aria-labelledby="home-name"]'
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
      if (element.closest('[aria-hidden="true"], [data-drift], [data-sides], img[data-bleed][alt=""], dialog:not([open])') || element.closest(scrollRegion)) continue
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

test.describe('the opening', () => {
  test('at 1440 × 900: the sentence, the name on two lines and both actions, all in the first screen', async ({ browser }) => {
    const { page, close } = await openPage(browser, 1440)
    await expect(page.locator('#home-name > span')).toHaveCount(2)
    await expect(page.locator('#home-name')).toBeInViewport({ ratio: 1 })
    const actions = page.locator(`${HERO} a[href]`)
    expect(await actions.count()).toBe(2)
    for (const action of await actions.all()) await expect(action).toBeInViewport({ ratio: 1 })
    const copy = await page.locator(`${HERO} p`).last().boundingBox()
    const name = await page.locator('#home-name').boundingBox()
    expect(copy && name && copy.y + copy.height <= name.y).toBe(true)
    await close()
  })

  test('at 390 px: the portrait first, the name over its foot, then the sentence', async ({ browser }) => {
    const { page, close } = await openPage(browser, 390)
    const [image, name, copy] = await Promise.all([page.locator(`${HERO} img`).first().boundingBox(), page.locator('#home-name').boundingBox(), page.getByText('A synthetic hero paragraph').boundingBox()])
    expect(image && name && copy).toBeTruthy()
    if (image && name && copy) {
      expect(image.y).toBeLessThan(name.y)
      expect(name.y).toBeLessThan(image.y + image.height)
      expect(name.y + name.height).toBeLessThanOrEqual(copy.y)
    }
    await close()
  })

  for (const width of [390, 1440] as const) {
    test(`at ${width} px: the seam follows the mouse and the arrow keys, and the drawing ends where the line is`, async ({ browser }) => {
      const { page, close } = await openPage(browser, width)
      await page.waitForSelector('html[data-enhanced]')
      const seam = page.getByRole('slider', { name: 'Move between the drawing and the photograph' })
      const line = page.locator('[data-sides] > span[aria-hidden]').first()
      const at = async () => ((await line.boundingBox())?.x ?? 0) + 1
      const cut = () => page.locator('[data-sides] img').nth(1).evaluate((image) => {
        const right = Number(/inset\(0(?:px)? calc\(([\d.]+)%|inset\(0(?:px)? ([\d.]+)%/.exec(getComputedStyle(image).clipPath)?.slice(1).find(Boolean) ?? NaN)
        const box = image.getBoundingClientRect()
        return box.right - (box.width * right) / 100
      })
      const start = await at()
      await seam.focus()
      for (let press = 0; press < 10; press++) await page.keyboard.press('ArrowLeft')
      const moved = await at()
      expect(moved).toBeLessThan(start - 10)
      const edge = await cut()
      if (Number.isFinite(edge)) expect(Math.abs(edge - moved)).toBeLessThan(3)

      const box = await seam.boundingBox()
      expect(box).toBeTruthy()
      if (box) {
        // Where the pointer lets go, there the line stands.
        const target = box.x + box.width * 0.75
        await page.mouse.click(target, box.y + box.height / 2)
        expect(Math.abs((await at()) - target)).toBeLessThan(width === 390 ? 14 : 12)
      }
      await close()
    })
  }

  test('without JavaScript both sides stand there, and nothing asks to be moved', async ({ browser }) => {
    const { page, close } = await openPage(browser, 1440, '/', { javaScriptEnabled: false })
    await expect(page.locator('[data-sides] img')).toHaveCount(2)
    await expect(page.locator('input[data-seam]')).toBeHidden()
    await close()
  })
})

test('the sections: their order, their grounds, then a dark footer', async ({ browser }) => {
  const { page, close } = await openPage(browser, 1440)
  const sections = await page.locator('main section[aria-labelledby]').evaluateAll((all) => all.map((section) => [section.getAttribute('aria-labelledby'), section.getAttribute('data-surface') ?? 'photo']))
  expect(sections).toEqual([
    ['home-name', 'photo'],
    ['sides-title', 'paper'],
    ['axiis-title', 'navy'],
    ['fxil-title', 'stone'],
    ['bench-title', 'dark'],
    ['method-title', 'stone'],
    ['record-title', 'paper'],
    ['tours-title', 'dark'],
    ['contact-title', 'brass'],
  ])
  // No two neighbours lie on the same ground.
  for (let i = 1; i < sections.length; i++) expect(sections[i][1]).not.toBe(sections[i - 1][1])
  await close()
})

test.describe('the sections', () => {
  test('every drawing arrives, says its size before, and is silent or has words', async ({ browser }) => {
    const { page, close } = await openPage(browser, 1440)
    await revealAll(page)
    const drawings = page.locator('main img[src^="/drawings/"]')
    expect(await drawings.count()).toBeGreaterThan(8)
    for (const drawing of await drawings.all()) {
      await drawing.scrollIntoViewIfNeeded()
      await expect.poll(() => drawing.evaluate((image: HTMLImageElement) => image.complete && image.naturalWidth > 0)).toBe(true)
      await expect(drawing).toHaveAttribute('width', /^\d+$/)
      await expect(drawing).toHaveAttribute('alt', /.*/)
    }
    await close()
  })

  test('AXIIS: three requests, and only one of them runs to the end', async ({ browser }) => {
    const { page, close } = await openPage(browser, 1440)
    const band = page.locator('section[aria-labelledby="axiis-title"]')
    expect(await band.locator('li').evaluateAll((items) => items.map((item) => item.getAttribute('data-at')))).toEqual(['done', 'gate', 'stop'])
    await expect(band.getByRole('link', { name: /^Walk through / })).toHaveAttribute('href', /^\/projects\//)
    await close()
  })

  test('the lab: six rooms and a door that is not one; the owner’s own parts come before the site’s words', async ({ browser }) => {
    const { page, close } = await openPage(browser, 1440)
    const band = page.locator('section[aria-labelledby="fxil-title"]')
    await expect(band.locator('li')).toHaveCount(7)
    await expect(band.locator('li').nth(0)).toContainText('Synthetic quotes')
    await expect(band.locator('li').nth(0)).toContainText('A design')
    await expect(band.locator('li').nth(2)).toContainText('Bars')
    // The drawing shows the same six states: design, runs, runs, building, building, runs.
    await expect(band.locator('img')).toHaveAttribute('src', /\/drawings\/lab-drrbbr\.svg/)
    await close()
  })

  test('the other projects: a plate is one link with the project’s name; a design is an outline and says so', async ({ browser }) => {
    const { page, close } = await openPage(browser, 1440)
    const plates = page.locator('section[aria-labelledby="bench-title"] article')
    expect(await plates.count()).toBeGreaterThan(0)
    for (const plate of await plates.all()) {
      await expect(plate.getByRole('link')).toHaveCount(1)
      const [name, title] = [await plate.getByRole('link').innerText(), await plate.getByRole('heading').innerText()]
      expect(name).toBe(title)
      if ((await plate.getAttribute('data-plate')) === 'none') {
        await expect(plate.locator('img')).toHaveAttribute('src', /-design-/)
        await expect(plate).toContainText('A design')
      }
    }
    await close()
  })

  test('the record: every bar has a name, its dates in words, and lies on the line', async ({ browser }) => {
    const { page, close } = await openPage(browser, 1440)
    const bars = page.locator('section[aria-labelledby="record-title"] ol li[data-kind]')
    expect(await bars.count()).toBeGreaterThan(1)
    for (const bar of await bars.all()) {
      await expect(bar.locator('b')).toHaveText(/\S/)
      await expect(bar.locator('small')).toHaveText(/\d{4}/)
      const [from, long] = [Number(await bar.getAttribute('data-from')), Number(await bar.getAttribute('data-long'))]
      expect(from).toBeGreaterThanOrEqual(0)
      expect(long).toBeGreaterThan(0)
      expect(from + long).toBeLessThanOrEqual(100)
    }
    await close()
  })
})

// Colour and opacity may still change (a hover colour, for instance); nothing may move.
const MOTION = /^(transform|translate|rotate|scale|inset|top|left|right|bottom|all)$/

test('reduced motion: nothing moves, under the pointer or on scroll', async ({ browser }) => {
  const { page, close } = await openPage(browser, 1440, '/', { reducedMotion: 'reduce' })
  await page.waitForSelector('html[data-enhanced]')
  await revealAll(page)
  await page.mouse.move(900, 400)
  await page.mouse.move(300, 700, { steps: 5 })
  await page.locator(`${HERO} a[href]`).first().hover()
  const moved = await page.evaluate((motion) => {
    const moves = (animation: Animation) => {
      if (animation instanceof CSSTransition) return new RegExp(motion).test(animation.transitionProperty)
      const effect = animation.effect instanceof KeyframeEffect ? animation.effect : null
      return (effect?.getKeyframes() ?? []).some((frame) => Object.keys(frame).some((key) => new RegExp(motion).test(key)))
    }
    const moving = '[data-tilt], [data-magnetic-target], [data-reveal], [data-drift], [data-header]'
    const transformed = [...document.querySelectorAll(moving)]
      .filter((element) => getComputedStyle(element).transform !== 'none')
      .map((element) => element.tagName.toLowerCase())
    const running = document
      .getAnimations()
      .filter((animation) => animation.playState === 'running' && moves(animation))
      .map((animation) => (animation instanceof CSSTransition ? animation.transitionProperty : animation.id))
    return { transformed, running }
  }, MOTION.source)
  expect(moved).toEqual({ transformed: [], running: [] })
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
    const hidden = await page.evaluate(() =>
      [...document.querySelectorAll('[data-reveal]')].filter((element) => getComputedStyle(element).opacity !== '1').length,
    )
    expect(hidden).toBe(0)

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
