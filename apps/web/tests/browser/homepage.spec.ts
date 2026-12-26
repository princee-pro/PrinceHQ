import { expect, test, type Page } from '@playwright/test'

import { openPage, revealAll, VIEWPORTS, type Width } from './support'

// The Studio II homepage (S2, docs/design/reference/home.html) and the
// certificate on a credential page: no horizontal overflow, the reference's
// composition, the band sequence, reduced motion and the pages without
// JavaScript. Run against the synthetic `dev` seed.

const WIDTHS = Object.keys(VIEWPORTS).map(Number) as Width[]
// What may scroll sideways within itself: a named region, and the row of section tabs (its links take the focus).
const SCROLL_REGION = '[role="region"][tabindex="0"], [data-tabs] ul'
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
      if (element.closest('[aria-hidden="true"], [data-drift], dialog:not([open])') || element.closest(scrollRegion)) continue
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

/** Where each line of the name starts: the text itself, not its box (the indent is padding). */
function nameLines(page: Page): Promise<Array<{ left: number; top: number }>> {
  return page.locator('#home-name > span').evaluateAll((spans) =>
    spans.map((span) => {
      const range = document.createRange()
      range.selectNodeContents(span)
      const box = range.getBoundingClientRect()
      return { left: box.left, top: box.top }
    }),
  )
}

test.describe('the hero', () => {
  test('at 1440 × 900: role, lede and both actions, then the name on two lines, the second indented, all in the first screen', async ({
    browser,
  }) => {
    const { page, close } = await openPage(browser, 1440)
    const lines = await nameLines(page)
    expect(lines.length).toBe(2)
    const size = await page.locator('#home-name').evaluate((heading) => parseFloat(getComputedStyle(heading).fontSize))
    // The reference indents the last word by 0.52 em.
    expect(lines[1].left - lines[0].left).toBeGreaterThan(0.45 * size)
    expect(lines[1].left - lines[0].left).toBeLessThan(0.6 * size)
    expect(lines[1].top).toBeGreaterThan(lines[0].top)

    await expect(page.locator('#home-name')).toBeInViewport({ ratio: 1 })
    const actions = page.locator(`${HERO} a[href]`)
    expect(await actions.count()).toBe(2)
    for (const action of await actions.all()) await expect(action).toBeInViewport({ ratio: 1 })
    // The copy sits above the name, as in the reference.
    const copy = await page.locator(`${HERO} p`).first().boundingBox()
    const name = await page.locator('#home-name').boundingBox()
    expect(copy && name && copy.y + copy.height <= name.y).toBe(true)
    await close()
  })

  test('at 390 px: the portrait first, the name over its foot, then the copy', async ({ browser }) => {
    const { page, close } = await openPage(browser, 390)
    const photo = page.locator(`${HERO} img`)
    test.skip((await photo.count()) === 0, 'the seed shows a portrait placeholder; without one the composition is the same on obsidian')
    const [image, name, copy] = await Promise.all([
      photo.boundingBox(),
      page.locator('#home-name').boundingBox(),
      page.locator(`${HERO} p`).first().boundingBox(),
    ])
    expect(image && name && copy).toBeTruthy()
    if (image && name && copy) {
      expect(image.y).toBeLessThan(name.y)
      expect(name.y).toBeLessThan(image.y + image.height)
      expect(name.y + name.height).toBeLessThanOrEqual(copy.y)
    }
    await close()
  })
})

test('the bands follow the reference: order and surfaces, then a dark footer', async ({ browser }) => {
  const { page, close } = await openPage(browser, 1440)
  const bands = await page.evaluate(() => {
    const luminance = (element: Element | null): string => {
      for (let node = element; node; node = node.parentElement) {
        const match = getComputedStyle(node).backgroundColor.match(/[\d.]+/g)
        if (!match || (match.length === 4 && Number(match[3]) === 0)) continue
        const [r, g, b] = match.slice(0, 3).map((value) => {
          const channel = Number(value) / 255
          return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
        })
        const y = 0.2126 * r + 0.7152 * g + 0.0722 * b
        return y < 0.1 ? 'dark' : y > 0.5 ? 'light' : 'mid'
      }
      return 'none'
    }
    const sections = [...document.querySelectorAll('main section[aria-labelledby]')].filter(
      (section) => section.parentElement?.closest('section') === null,
    )
    return {
      order: sections.map((section) => section.getAttribute('aria-labelledby')),
      surfaces: [...sections.map(luminance), luminance(document.querySelector('footer'))],
    }
  })
  expect(bands.order).toEqual([
    'home-name',
    'tours-title',
    'desk-title',
    'axiis-title',
    'fxil-title',
    'bench-title',
    'method-title',
    'record-title',
    'contact-title',
  ])
  expect(bands.surfaces).toEqual(['dark', 'dark', 'dark', 'dark', 'dark', 'light', 'light', 'dark', 'light', 'dark'])
  await close()
})

test.describe('the bands', () => {
  test('"On my desk now": at most three projects, each a link to its page', async ({ browser }) => {
    const { page, close } = await openPage(browser, 1440)
    const items = page.locator('section[aria-labelledby="desk-title"] a[href^="/projects/"]')
    const count = await items.count()
    expect(count).toBeGreaterThan(0)
    expect(count).toBeLessThanOrEqual(3)
    for (const item of await items.all()) await expect(item.locator('h3')).toHaveText(/\S/)
    await close()
  })

  test('AXIIS: a labelled line drawing, the approval gate between reasoning and control, no boxed chips', async ({ browser }) => {
    const { page, close } = await openPage(browser, 1440)
    const band = page.locator('section[aria-labelledby="axiis-title"]')
    const figure = band.locator('figure')
    await expect(figure.locator('figcaption')).toContainText('Illustration')
    const rows = await figure.locator(':scope > div').evaluateAll((divs) => divs.map((div) => div.querySelector('b')?.textContent))
    expect(rows).toEqual(['Interfaces', 'Reasoning', 'Approval gate', 'Control', 'Memory'])
    const boxed = await figure.locator('li').evaluateAll(
      (items) =>
        items.filter((item) => {
          const style = getComputedStyle(item)
          return ['Top', 'Right', 'Bottom', 'Left'].every(
            (side) => parseFloat(style.getPropertyValue(`border-${side.toLowerCase()}-width`)) > 0,
          )
        }).length,
    )
    expect(boxed).toBe(0)
    await expect(band.getByRole('link', { name: 'Explore the architecture' })).toHaveAttribute('href', /^\/projects\//)
    // A preview only: no exhibit, no scroll region.
    expect(await band.locator('section, [role="region"]').count()).toBe(0)
    await close()
  })

  test('FXIL: every stage has its letter and its status in words', async ({ browser }) => {
    const { page, close } = await openPage(browser, 1440)
    const stages = page.locator('ol[aria-labelledby="fxil-rail"] > li')
    expect(await stages.count()).toBeGreaterThanOrEqual(5)
    for (const stage of await stages.all()) {
      await expect(stage.locator('span').first()).toHaveText(/^[A-Z]$/)
      await expect(stage.locator('span').last()).toHaveText(/^[A-Z][a-z]+( [a-z]+)*$/)
    }
    await close()
  })

  test('"Also on the bench": rows, not cards, each source link naming its project', async ({ browser }) => {
    const { page, close } = await openPage(browser, 1440)
    const rows = page.locator('section[aria-labelledby="bench-title"] article')
    expect(await rows.count()).toBeGreaterThan(0)
    const cards = await rows.evaluateAll(
      (articles) =>
        articles.filter((article) => {
          const style = getComputedStyle(article)
          return style.boxShadow !== 'none' || parseFloat(style.borderTopLeftRadius) > 0 || parseFloat(style.borderLeftWidth) > 0
        }).length,
    )
    expect(cards).toBe(0)
    for (const row of await rows.all()) {
      // The title is the heading's own text; the reference puts the sub-line in a <small> inside it.
      const title = await row.locator('h3').evaluate((heading) => (heading.firstChild?.textContent ?? '').trim())
      const source = row.getByRole('link', { name: /^View the source of / })
      if ((await source.count()) > 0) await expect(source).toHaveAccessibleName(`View the source of ${title}`)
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
