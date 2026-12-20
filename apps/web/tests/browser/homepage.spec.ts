import { expect, test, type Page } from '@playwright/test'

import { openPage, revealAll, VIEWPORTS, type Width } from './support'

// The homepage (S1 section 7, DESIGN.md §3, S1-C1 Part C): no horizontal
// overflow, the showcase composition, the surface sequence, reduced motion
// and the page without JavaScript.

const WIDTHS = Object.keys(VIEWPORTS).map(Number) as Width[]
const SCROLL_REGION = '[role="region"][tabindex="0"]'

/**
 * Content that sticks out sideways: past the viewport, or past the nearest
 * ancestor that clips or scrolls. Decorative layers (aria-hidden), the hero's
 * drifting background (made larger than the hero so it can pan, and clipped
 * by it), visually hidden text and the labelled scroll regions are left out.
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
      if (element.closest('[aria-hidden="true"], [data-drift]') || element.closest(scrollRegion)) continue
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

for (const path of ['/', '/work']) {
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

test.describe('flagship showcases', () => {
  test('at 1440 × 900: copy first and at the top, title and action seen together, a labelled preview at most 560 px high', async ({
    browser,
  }) => {
    const { page, close } = await openPage(browser, 1440)
    await revealAll(page)
    const panels = page.locator('section[aria-labelledby="flagships-title"] article')
    const count = await panels.count()
    expect(count).toBeGreaterThan(0)
    for (let index = 0; index < count; index += 1) {
      const panel = panels.nth(index)
      const title = panel.locator('h3')
      const action = panel.locator('a[href^="/work/"]')
      await title.evaluate((heading) => window.scrollTo(0, heading.getBoundingClientRect().top + window.scrollY - 72 - 24))
      await expect(title).toBeInViewport({ ratio: 1 })
      await expect(action).toBeInViewport({ ratio: 1 })

      // The copy starts at the top of the panel, not pushed down beside the preview.
      const offset = await panel.evaluate((article) => {
        const copy = article.firstElementChild
        return copy ? (copy.firstElementChild?.getBoundingClientRect().top ?? 0) - article.getBoundingClientRect().top : -1
      })
      expect(offset).toBeGreaterThanOrEqual(0)
      expect(offset).toBeLessThanOrEqual(64)

      const preview = panel.locator('figure')
      if ((await preview.count()) === 0) continue
      await expect(preview.locator('figcaption')).toContainText('Illustration')
      const size = await preview.evaluate((figure) => ({
        height: figure.getBoundingClientRect().height,
        inner: figure.scrollHeight > figure.clientHeight + 1 || figure.scrollWidth > figure.clientWidth + 1,
      }))
      expect(size.height).toBeLessThanOrEqual(560)
      expect(size.inner).toBe(false)
    }
    await close()
  })

  for (const width of WIDTHS) {
    test(`at ${width} px: every homepage preview keeps its proportion (3:4 on a phone, 5:4 from 640 px), at most 560 px high`, async ({
      browser,
    }) => {
      const { page, close } = await openPage(browser, width)
      const expected = width >= 640 ? 5 / 4 : 3 / 4
      const sizes = await page.locator('main figure').evaluateAll((figures) =>
        figures.map((figure) => {
          const box = figure.getBoundingClientRect()
          return { ratio: box.width / box.height, height: box.height, scrolls: figure.scrollHeight > figure.clientHeight + 1 }
        }),
      )
      // The two flagships and the PrinceHQ feature.
      expect(sizes.length).toBe(3)
      for (const size of sizes) {
        expect(Math.abs(size.ratio - expected)).toBeLessThanOrEqual(0.02)
        expect(size.height).toBeLessThanOrEqual(560)
        expect(size.scrolls).toBe(false)
      }
      await close()
    })
  }

  test('no homepage band holds a full exhibit: each shows a labelled preview', async ({ browser }) => {
    const { page, close } = await openPage(browser, 1440)
    for (const id of ['flagships-title', 'feature-title']) {
      const band = page.locator(`section[aria-labelledby="${id}"]`)
      // Every exhibit is a <section> of its own (src/exhibits), some with a scroll region.
      expect(await band.locator('section, [role="region"]').count(), id).toBe(0)
      for (const caption of await band.locator('figure figcaption').all()) await expect(caption).toContainText('Illustration')
    }
    await expect(page.locator('section[aria-labelledby="feature-title"] figure')).toHaveCount(1)
    await close()
  })

  test('at 390 px: the copy and its action come before the preview', async ({ browser }) => {
    const { page, close } = await openPage(browser, 390)
    await revealAll(page)
    const panels = page.locator('section[aria-labelledby="flagships-title"] article:has(figure)')
    const count = await panels.count()
    expect(count).toBeGreaterThan(0)
    for (let index = 0; index < count; index += 1) {
      const panel = panels.nth(index)
      const action = await panel.locator('a[href^="/work/"]').boundingBox()
      const preview = await panel.locator('figure').boundingBox()
      expect(action && preview && action.y + action.height <= preview.y).toBe(true)
    }
    await close()
  })
})

test('surfaces follow DESIGN.md §3.2: dark, dark, dark, paper, paper, dark, dark, paper, then a dark footer', async ({ browser }) => {
  const { page, close } = await openPage(browser, 1440)
  const surfaces = await page.evaluate(() => {
    const of = (selector: string) => document.querySelector(selector)?.getAttribute('data-surface') ?? 'missing'
    return [
      of('section[aria-labelledby="hero-title"]'),
      of('section[aria-label="Focus"]'),
      of('section[aria-labelledby="flagships-title"]'),
      of('section[aria-labelledby="feature-title"]'),
      of('section[aria-labelledby="capabilities-title"]'),
      of('section[aria-labelledby="record-title"]'),
      of('section[aria-labelledby="credentials-title"]'),
      of('section[aria-labelledby="contact-title"]'),
      of('footer'),
    ]
  })
  expect(surfaces).toEqual(['dark', 'dark', 'dark', 'paper', 'paper', 'dark', 'dark', 'paper', 'dark'])
  await close()
})

// Colour and opacity may still change (a hover colour, for instance); nothing may move.
const MOTION = /^(transform|translate|rotate|scale|inset|top|left|right|bottom|all)$/

test('reduced motion: nothing moves, under the pointer or on scroll', async ({ browser }) => {
  const { page, close } = await openPage(browser, 1440, '/', { reducedMotion: 'reduce' })
  await page.waitForSelector('html[data-enhanced]')
  await revealAll(page)
  const art = page.locator('[data-tilt]').first()
  await art.scrollIntoViewIfNeeded()
  const box = await art.boundingBox()
  if (box) {
    await page.mouse.move(box.x + box.width * 0.8, box.y + box.height * 0.2)
    await page.mouse.move(box.x + box.width * 0.2, box.y + box.height * 0.8, { steps: 5 })
  }
  const button = page.locator('[data-magnetic]').first()
  await button.hover()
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

test.describe('without JavaScript', () => {
  test('the content is visible, menus open natively, Search goes to /ask, the footer anchor goes to the top', async ({
    browser,
  }) => {
    const { page, close } = await openPage(browser, 1440, '/', { javaScriptEnabled: false })
    expect(await page.locator('html[data-enhanced]').count()).toBe(0)
    const hidden = await page.evaluate(() =>
      [...document.querySelectorAll('[data-reveal]')].filter((element) => getComputedStyle(element).opacity !== '1').length,
    )
    expect(hidden).toBe(0)

    const work = page.locator('[data-header] nav[aria-label="Main"] details[data-menu]').first()
    await work.locator('summary').click()
    await expect(work).toHaveAttribute('open', '')
    await expect(work.locator('a[href="/work"]')).toBeVisible()
    await work.locator('summary').click()

    const search = page.locator('[data-header] [data-palette-open]')
    await expect(search).toHaveAttribute('href', '/ask')

    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight))
    await page.locator('footer a[href="#main"]').click()
    await expect(page).toHaveURL(/#main$/)
    await expect(page.locator('#main')).toBeInViewport()

    await search.click()
    await expect(page).toHaveURL(/\/ask$/)
    await expect(page.locator('h1')).toBeVisible()
    await close()
  })
})
