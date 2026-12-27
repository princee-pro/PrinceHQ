import { getPayload } from 'payload'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { DEFAULT_HOME, getHome } from '@/server/public-data/globals'

// S1 section 8 (S1-V finding 3): the `home` public read. The anonymous read
// asks for published fields only, and getHome() rebuilds its output from
// them: private and unknown fields never pass, the portrait appears only
// while it is shown and public, and storage file names never leave.
// S2: the Studio II fields (lede, band copy, method, record note, contact
// heading) and the retired S1 sections, which read as their successors.

vi.mock('@payload-config', () => ({ default: {} }))
vi.mock('payload', () => ({ getPayload: vi.fn() }))

const FILENAME = 'STORAGE-FILENAME-MARKER.png'
const findGlobal = vi.fn()

const publicImage = {
  id: 9,
  alt: 'Synthetic abstract texture',
  visibility: 'public',
  mimeType: 'image/png',
  filename: FILENAME,
  url: `/api/media/file/${FILENAME}`,
  width: 2400,
  height: 1600,
  sizes: {
    'hero-390': { width: 390, height: 260, filename: `hero-390-${FILENAME}` },
    'hero-1440': { width: 1440, height: 960, filename: `hero-1440-${FILENAME}` },
  },
}

const published = {
  _status: 'published',
  heroLede: 'Synthetic hero lede',
  positioning: 'Synthetic positioning line',
  description: 'DESCRIPTION-RETIRED-MARKER',
  primaryAction: { label: 'See the work', target: 'work' },
  secondaryAction: { label: 'Off the list', target: 'https://example.invalid' },
  portrait: publicImage,
  showPortrait: true,
  portraitFocusX: 33,
  portraitFocusY: 101,
  scrim: 'soft',
  focusItems: [{ label: 'FOCUS-RETIRED-MARKER', line: 'A synthetic line', target: 'work' }],
  bench: { heading: 'Synthetic bench heading', lede: null, internal: 'BENCH-PRIVATE-MARKER' },
  method: {
    heading: 'Synthetic method heading',
    lede: 'Synthetic method lede',
    steps: [
      { id: 'a', title: 'Direction', detail: 'Synthetic detail' },
      { id: 'b', title: '', detail: 'No title, so dropped' },
      { id: 'c', title: 'Merge', detail: null },
    ],
  },
  recordNote: 'Synthetic record note',
  contactHeading: 'Synthetic contact heading',
  featuredProjects: [
    { id: 1, slug: 'public-one', title: 'Public one', _status: 'published', visibility: 'public', internalNotes: 'NOTE-MARKER' },
    { id: 2, slug: 'draft-two', title: 'Draft two', _status: 'draft', visibility: 'public' },
    { id: 3, slug: 'private-three', title: 'Private three', _status: 'published', visibility: 'private' },
    4,
  ],
  sections: [
    { section: 'hero', visible: true },
    { section: 'capabilities', visible: false },
    { section: 'flagships', visible: true },
    { section: 'hero', visible: true },
    { section: 'unknown', visible: true },
    { section: 'credentials', visible: true },
    { section: 'record', visible: true },
    { section: 'axiis', visible: true },
  ],
  motionLevel: 'calm',
  effects: { magnetic: true, reveal: true, tilt: true },
  internalNotes: 'HOME-PRIVATE-MARKER',
}

beforeEach(() => {
  findGlobal.mockReset()
  vi.mocked(getPayload).mockResolvedValue({ findGlobal } as unknown as Awaited<ReturnType<typeof getPayload>>)
})

describe('getHome()', () => {
  it('reads the published global anonymously, with an explicit field list', async () => {
    findGlobal.mockResolvedValue(published)
    await getHome()
    const options = findGlobal.mock.calls[0]?.[0]
    expect(options).toMatchObject({ slug: 'home', overrideAccess: false, draft: false })
    expect(options).not.toHaveProperty('user')
    expect(Object.keys(options.select).sort()).toEqual(
      [
        '_status',
        'bench',
        'contactHeading',
        'effects',
        'featuredProjects',
        'heroLede',
        'method',
        'motionLevel',
        'portrait',
        'portraitDrawing',
        'portraitFocusX',
        'portraitFocusY',
        'positioning',
        'primaryAction',
        'recordHeading',
        'recordNote',
        'scrim',
        'secondaryAction',
        'sections',
        'showPortrait',
        'sides',
      ].sort(),
    )
    expect(options.populate.media).not.toHaveProperty('filename')
    expect(options.populate.media).not.toHaveProperty('url')
  })

  it('returns the defaults while nothing is published', async () => {
    findGlobal.mockResolvedValue({ ...published, _status: 'draft' })
    expect(await getHome()).toEqual(DEFAULT_HOME)
  })

  it('rebuilds the output: no private field, no storage file name, no Payload URL', async () => {
    findGlobal.mockResolvedValue(published)
    const home = await getHome()
    const serialized = JSON.stringify(home)
    expect(Object.keys(home).sort()).toEqual(
      [
        'bench',
        'contactHeading',
        'featuredProjects',
        'heroLede',
        'method',
        'motion',
        'portrait',
        'positioning',
        'primaryAction',
        'recordHeading',
        'recordNote',
        'secondaryAction',
        'sections',
        'sides',
      ].sort(),
    )
    for (const marker of [
      'HOME-PRIVATE-MARKER',
      'NOTE-MARKER',
      'STORAGE-FILENAME-MARKER',
      '/api/',
      'BENCH-PRIVATE-MARKER',
      'DESCRIPTION-RETIRED-MARKER',
      'FOCUS-RETIRED-MARKER',
    ]) {
      expect(serialized).not.toContain(marker)
    }
  })

  it('returns the portrait only through the media route, with clamped focal points', async () => {
    findGlobal.mockResolvedValue(published)
    const { portrait } = await getHome()
    expect(portrait).toEqual({
      alt: 'Synthetic abstract texture',
      width: 1440,
      height: 960,
      focusX: 35,
      focusY: 100,
      scrim: 'soft',
      drawing: null,
      sources: [
        { variant: 'hero-390', url: '/media/9/hero-390', width: 390, height: 260 },
        { variant: 'hero-1440', url: '/media/9/hero-1440', width: 1440, height: 960 },
      ],
      // The original, through the same route (S2: a certificate opens at full size).
      full: { variant: 'original', url: '/media/9/original', width: 2400, height: 1600 },
    })
  })

  it('leaves the portrait out while it is hidden, private or unpopulated', async () => {
    for (const doc of [
      { ...published, showPortrait: false },
      { ...published, portrait: { ...publicImage, visibility: 'private' } },
      { ...published, portrait: 9 },
    ]) {
      findGlobal.mockResolvedValue(doc)
      expect((await getHome()).portrait).toBeNull()
    }
  })

  it('returns the drawn side of the portrait only when its picture is public', async () => {
    findGlobal.mockResolvedValue({ ...published, portraitDrawing: { ...publicImage, id: 12 } })
    expect((await getHome()).portrait?.drawing?.sources.map((source) => source.url)).toEqual(['/media/12/hero-390', '/media/12/hero-1440'])
    findGlobal.mockResolvedValue({ ...published, portraitDrawing: { ...publicImage, id: 12, visibility: 'private' } })
    expect((await getHome()).portrait?.drawing).toBeNull()
  })

  it('keeps only eligible featured projects, as slug and title, in order', async () => {
    findGlobal.mockResolvedValue(published)
    expect((await getHome()).featuredProjects).toEqual([{ slug: 'public-one', title: 'Public one' }])
  })

  it('turns targets into paths only through the fixed list', async () => {
    findGlobal.mockResolvedValue(published)
    const home = await getHome()
    expect(home.primaryAction).toEqual({ label: 'See the work', href: '/projects' })
    expect(home.secondaryAction).toBeNull()
  })

  it('keeps the visible, known sections once each, in the owner’s order; a retired S1 section reads as its successors', async () => {
    findGlobal.mockResolvedValue(published)
    // flagships -> axiis, fxil; credentials -> nothing (part of the record); the later axiis is a repeat.
    expect((await getHome()).sections).toEqual(['hero', 'axiis', 'fxil', 'record'])
  })

  it('maps an S1 default order to the sections of today', async () => {
    const s1 = ['hero', 'focus', 'flagships', 'feature', 'capabilities', 'record', 'credentials', 'contact']
    findGlobal.mockResolvedValue({ ...published, sections: s1.map((section) => ({ section, visible: true })) })
    expect((await getHome()).sections).toEqual(['hero', 'axiis', 'fxil', 'bench', 'method', 'record', 'contact'])
  })

  it('returns the Studio II copy, the method without untitled steps, and no method without a heading', async () => {
    findGlobal.mockResolvedValue(published)
    const home = await getHome()
    expect(home.heroLede).toBe('Synthetic hero lede')
    expect(home.bench).toEqual({ heading: 'Synthetic bench heading', lede: null })
    expect(home.method).toEqual({
      heading: 'Synthetic method heading',
      lede: 'Synthetic method lede',
      steps: [
        { title: 'Direction', detail: 'Synthetic detail' },
        { title: 'Merge', detail: null },
      ],
    })
    expect(home.recordNote).toBe('Synthetic record note')
    expect(home.contactHeading).toBe('Synthetic contact heading')
    findGlobal.mockResolvedValue({ ...published, method: { heading: ' ', lede: 'x', steps: [] } })
    expect((await getHome()).method).toBeNull()
  })

  it('limits the effects to the motion level', async () => {
    findGlobal.mockResolvedValue(published)
    expect((await getHome()).motion).toEqual({ level: 'calm', effects: ['reveal'] })
    findGlobal.mockResolvedValue({ ...published, motionLevel: 'off' })
    expect((await getHome()).motion).toEqual({ level: 'off', effects: [] })
  })
})
