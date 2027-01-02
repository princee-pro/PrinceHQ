import { expect, test, type Page } from '@playwright/test'

import { openPage } from './support'

// What a visitor really sees, at 100 % zoom (ADR-0050, DESIGN.md §8). The
// other checks ask whether a page works. These ask whether it is the design
// the owner approved: four colours, ordinary sizes, content on the first
// screen, and nothing that leaves the page.

/** One page of each kind, with the longest title and a record without a picture among them. */
const PAGES = [
  '/',
  '/projects',
  '/projects/demo-public-flagship',
  '/projects/demo-cabinet-data',
  '/projects/demo-flagship-two/demo-blocks',
  '/research',
  '/research/demo-investigation',
  '/research/demo-long-title',
  '/writing/demo-note-one',
  '/cv',
  '/experience',
  '/experience/demo-engineer',
  '/education',
  '/skills',
  '/credentials',
  '/credentials/demo-course-one',
  '/about',
  '/tours',
  '/numbers',
  '/colophon',
  '/search?q=demo',
  '/contact',
]
/** Where a visitor decides whether to stay: their first section begins on the first screen of a laptop. */
const FIRST_SCREEN = ['/', '/projects', '/projects/demo-public-flagship', '/research', '/research/demo-investigation', '/cv', '/experience', '/education', '/skills', '/credentials', '/numbers', '/colophon']

const SIZES = [
  { width: 320, height: 640 },
  { width: 390, height: 844 },
  { width: 768, height: 1024 },
  { width: 1366, height: 768 },
  { width: 1440, height: 900 },
  { width: 1920, height: 1080 },
  { width: 2560, height: 1440 },
]

const LAPTOP = { width: 1366, height: 768 }

async function at(page: Page, size: { width: number; height: number }, path: string) {
  await page.setViewportSize(size)
  await page.goto(path)
  await page.evaluate(() => document.fonts.ready)
}

/** Everything drawn on the page that is neither grey nor one of the warm tones between ivory and near-black; and every gradient and shadow. */
function foreignColours(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const canvas = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
    if (!canvas) return ['no canvas']
    const known = new Map<string, boolean>()
    // Read through a canvas, because a mixed colour computes to color(srgb …) and not to rgb().
    const allowed = (value: string) => {
      const before = known.get(value)
      if (before !== undefined) return before
      canvas.clearRect(0, 0, 1, 1)
      canvas.fillStyle = value
      canvas.fillRect(0, 0, 1, 1)
      const [r, g, b, a] = canvas.getImageData(0, 0, 1, 1).data
      // Warm neutral: red is never below green, green never below blue, and they stay within the distance of beige.
      const good = a < 8 || (r >= g - 2 && g >= b - 2 && r - b <= 26)
      known.set(value, good)
      return good
    }
    const found = new Set<string>()
    for (const element of document.querySelectorAll<HTMLElement | SVGElement>('body, body *')) {
      if (!element.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue
      const name = `${element.tagName.toLowerCase()}.${element.getAttribute('class')?.split(' ')[0] ?? ''}`
      const style = getComputedStyle(element)
      const drawn = element instanceof SVGElement ? [style.fill, style.stroke] : [style.color, style.backgroundColor, style.borderTopColor, style.borderBottomColor, style.borderLeftColor, style.borderRightColor]
      for (const value of drawn) if (value && value !== 'none' && !value.startsWith('url(') && !allowed(value)) found.add(`${name}: ${value}`)
      if (/gradient/.test(style.backgroundImage)) found.add(`${name}: a gradient`)
      // A line drawn inside an element, or a ring around it, is a rule and no shadow.
      if (style.boxShadow !== 'none' && !/ 0px 0px 0px \d|inset/.test(style.boxShadow)) found.add(`${name}: a shadow`)
    }
    return [...found]
  })
}

test('only the four colours and what lies between them, no gradient and no shadow', async ({ page }) => {
  test.setTimeout(180_000)
  for (const path of PAGES) {
    await at(page, LAPTOP, path)
    expect([path, await foreignColours(page)]).toEqual([path, []])
  }
})

test('no words have the colour of what they stand on', async ({ page }) => {
  test.setTimeout(120_000)
  // axe leaves this case to a person: “the same colour, perhaps on purpose”. Here it never is.
  for (const path of PAGES) {
    await at(page, LAPTOP, path)
    const lost = await page.evaluate(() => {
      const canvas = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
      if (!canvas) return ['no canvas']
      const read = (value: string) => {
        canvas.clearRect(0, 0, 1, 1)
        canvas.fillStyle = value
        canvas.fillRect(0, 0, 1, 1)
        return [...canvas.getImageData(0, 0, 1, 1).data]
      }
      const found = new Set<string>()
      const texts = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
      while (texts.nextNode()) {
        const [text, element] = [texts.currentNode.textContent?.trim(), texts.currentNode.parentElement]
        if (!text || !element || element instanceof SVGElement || element.closest('script, style, noscript, template, dialog:not([open])')) continue
        const box = element.getBoundingClientRect()
        if (box.width <= 1 || box.height <= 1 || !element.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue
        let ground: number[] = [255, 255, 255, 255]
        for (let under: Element | null = element; under; under = under.parentElement) {
          const colour = read(getComputedStyle(under).backgroundColor)
          if (colour[3] > 250) {
            ground = colour
            break
          }
        }
        const ink = read(getComputedStyle(element).color)
        if (Math.max(...[0, 1, 2].map((i) => Math.abs(ink[i] - ground[i]))) < 60) found.add(text.slice(0, 50))
      }
      return [...found]
    })
    expect([path, lost]).toEqual([path, []])
  }
})

test('titles have an ordinary size on every screen, and no label is small', async ({ page }) => {
  test.setTimeout(300_000)
  for (const size of [SIZES[1], LAPTOP, SIZES[5], SIZES[6]]) {
    for (const path of PAGES) {
      await at(page, size, path)
      const sizes = await page.evaluate(() => {
        const px = (element: Element) => parseFloat(getComputedStyle(element).fontSize)
        const small = new Set<string>()
        const texts = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
        while (texts.nextNode()) {
          const [text, element] = [texts.currentNode.textContent?.trim(), texts.currentNode.parentElement]
          // An index in a formula is small by the rules of its notation.
          if (!text || !element || element.closest('script, style, noscript, template, math, title, desc, dialog:not([open])')) continue
          const box = element.getBoundingClientRect()
          if (box.width <= 1 || box.height <= 1 || !element.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue
          let shown = px(element)
          // Words in a drawing are as large as they are shown, not as they were drawn.
          if (element instanceof SVGGraphicsElement) {
            const matrix = element.getScreenCTM()
            shown *= matrix ? Math.hypot(matrix.a, matrix.b) : 1
          }
          if (shown < 12.9) small.add(`${shown.toFixed(1)} px: ${text.slice(0, 40)}`)
        }
        return { root: px(document.documentElement), title: [...document.querySelectorAll('h1')].map(px), sections: [...document.querySelectorAll('main h2')].map(px), small: [...small] }
      })
      const where = `${path} at ${size.width} px`
      expect(sizes.root, where).toBe(16)
      expect(sizes.title.length, where).toBe(1)
      expect(sizes.title[0], where).toBeGreaterThanOrEqual(28)
      expect(sizes.title[0], where).toBeLessThanOrEqual(path === '/' ? 60 : 48)
      for (const section of sizes.sections) expect(section, where).toBeLessThanOrEqual(36)
      expect([where, sizes.small]).toEqual([where, []])
    }
  }
})

test('on a laptop the first screen says something, and the next section begins on it', async ({ page }) => {
  test.setTimeout(120_000)
  // What is left of 768 px under the bars of a browser.
  const seen = { width: 1366, height: 650 }
  for (const path of FIRST_SCREEN) {
    await at(page, seen, path)
    const first = await page.evaluate(() => {
      const second = document.querySelector('main h2')
      const title = document.querySelector('main h1')?.getBoundingClientRect()
      return { section: second ? Math.round(second.getBoundingClientRect().top) : 0, titleEnds: title ? Math.round(title.bottom) : 9999, width: document.documentElement.scrollWidth }
    })
    expect(first.titleEnds, path).toBeLessThan(300)
    expect(first.section, path).toBeLessThan(seen.height)
  }
})

for (const size of SIZES) {
  test(`nothing leaves the page at ${size.width} px, and words in a drawing stay inside it`, async ({ page }) => {
    test.setTimeout(180_000)
    for (const path of PAGES) {
      await at(page, size, path)
      const wrong = await page.evaluate(() => {
        const found: string[] = []
        if (document.documentElement.scrollWidth > window.innerWidth) found.push(`the page is ${document.documentElement.scrollWidth} px wide`)
        for (const drawing of document.querySelectorAll('main svg')) {
          const frame = drawing.getBoundingClientRect()
          if (frame.width < 60) continue
          const words = [...drawing.querySelectorAll('text')].map((text) => ({ says: text.textContent, box: text.getBoundingClientRect() }))
          words.forEach(({ says, box }, i) => {
            if (box.left < frame.left - 2 || box.right > frame.right + 2) found.push(`“${says}” leaves its drawing`)
            for (const other of words.slice(i + 1)) {
              const across = Math.min(box.right, other.box.right) - Math.max(box.left, other.box.left)
              const down = Math.min(box.bottom, other.box.bottom) - Math.max(box.top, other.box.top)
              if (across > 1 && down > 4) found.push(`“${says}” lies on “${other.says}”`)
            }
          })
        }
        return found
      })
      expect([path, wrong]).toEqual([path, []])
    }
  })
}

test('at 200 % zoom a laptop shows the page in one column, with everything on it', async ({ browser }) => {
  test.setTimeout(120_000)
  // Zooming to 200 % halves the space a page has: 683 × 384, each point drawn twice.
  const context = await browser.newContext({ baseURL: test.info().project.use.baseURL, viewport: { width: 683, height: 384 }, deviceScaleFactor: 2 })
  const page = await context.newPage()
  for (const path of PAGES) {
    await page.goto(path)
    const state = await page.evaluate(() => ({ over: document.documentElement.scrollWidth - window.innerWidth, sticks: [...document.querySelectorAll<HTMLElement>('body *')].filter((element) => ['sticky', 'fixed'].includes(getComputedStyle(element).position) && element.checkVisibility()).reduce((sum, element) => Math.max(sum, element.getBoundingClientRect().height), 0) }))
    expect(state.over, path).toBeLessThanOrEqual(0)
    // What stays in view takes at most a fifth of a screen this low.
    expect(state.sticks, path).toBeLessThanOrEqual(77)
  }
  await context.close()
})

test('a visitor’s own larger letters are used, and nothing is cut off', async ({ browser }) => {
  const { page, close } = await openPage(browser, 1440)
  for (const path of ['/', '/projects', '/research/demo-investigation', '/cv']) {
    await page.goto(path)
    const before = await page.locator('main p').first().evaluate((element) => parseFloat(getComputedStyle(element).fontSize))
    // The browser's setting “very large” is a base of 24 px.
    await page.addStyleTag({ content: '' }).catch(() => undefined)
    await page.evaluate(() => {
      const sheet = new CSSStyleSheet()
      sheet.replaceSync('html { font-size: 24px !important }')
      document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet]
    })
    const after = await page.locator('main p').first().evaluate((element) => parseFloat(getComputedStyle(element).fontSize))
    expect(after / before, path).toBeGreaterThan(1.3)
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), path).toBeLessThanOrEqual(0)
  }
  await close()
})

/** What one page may send for its first view, compressed as it travels. Pictures the owner uploads are counted apart. */
const BUDGET = { html: 40_000, css: 45_000, script: 55_000, font: 150_000, requests: 30 }

test('the pages are light', async ({ browser }) => {
  test.setTimeout(120_000)
  const lines: string[] = []
  for (const path of ['/', '/projects', '/projects/demo-public-flagship', '/research', '/research/demo-investigation', '/cv']) {
    const { page, close } = await openPage(browser, 1440, '/robots.txt')
    const session = await page.context().newCDPSession(page)
    await session.send('Network.enable')
    await session.send('Network.setCacheDisabled', { cacheDisabled: true })
    const kinds = new Map<string, string>()
    const sums: Record<string, number> = { Document: 0, Stylesheet: 0, Script: 0, Font: 0, Image: 0, Other: 0 }
    let requests = 0
    session.on('Network.responseReceived', ({ requestId, type }) => kinds.set(requestId, type))
    session.on('Network.loadingFinished', ({ requestId, encodedDataLength }) => {
      const kind = kinds.get(requestId) ?? 'Other'
      sums[kind in sums ? kind : 'Other'] += encodedDataLength
      requests += 1
    })
    await page.goto(path, { waitUntil: 'networkidle' })
    const paint = await page.evaluate(() => new Promise<{ lcp: number; cls: number }>((resolve) => {
      let [lcp, cls] = [0, 0]
      new PerformanceObserver((list) => list.getEntries().forEach((entry) => (lcp = entry.startTime))).observe({ type: 'largest-contentful-paint', buffered: true })
      new PerformanceObserver((list) => (list.getEntries() as (PerformanceEntry & { value: number })[]).forEach((entry) => (cls += entry.value))).observe({ type: 'layout-shift', buffered: true })
      setTimeout(() => resolve({ lcp: Math.round(lcp), cls: Number(cls.toFixed(3)) }), 300)
    }))
    lines.push(`${path}: html ${Math.round(sums.Document / 1000)} kB, css ${Math.round(sums.Stylesheet / 1000)}, script ${Math.round(sums.Script / 1000)}, fonts ${Math.round(sums.Font / 1000)}, pictures ${Math.round(sums.Image / 1000)}, ${requests} requests, largest paint ${paint.lcp} ms, shift ${paint.cls}`)
    expect.soft(sums.Document, path).toBeLessThanOrEqual(BUDGET.html)
    expect.soft(sums.Stylesheet, path).toBeLessThanOrEqual(BUDGET.css)
    expect.soft(sums.Script, path).toBeLessThanOrEqual(BUDGET.script)
    expect.soft(sums.Font, path).toBeLessThanOrEqual(BUDGET.font)
    expect.soft(requests, path).toBeLessThanOrEqual(BUDGET.requests)
    expect.soft(paint.cls, path).toBeLessThanOrEqual(0.02)
    await close()
  }
  console.log(lines.join('\n'))
})
