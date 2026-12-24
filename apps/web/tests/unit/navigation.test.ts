import { describe, expect, it } from 'vitest'

import { buildNavigation, DEFAULT_HEADER, markedEntry, NAV_ENTRIES } from '@/content/navigation'

const keys = (entries: { key: string }[]) => entries.map((entry) => entry.key)

describe('the navigation the owner arranges (ADR-0020)', () => {
  it('uses the site’s own order until there are rows', () => {
    const { header, more } = buildNavigation([])
    expect(keys(header)).toEqual([...DEFAULT_HEADER])
    expect(keys([...header, ...more]).sort()).toEqual(keys([...NAV_ENTRIES]).sort())
  })

  it('follows the rows: order, names and place; a page without a row stays in the menu', () => {
    const { header, more } = buildNavigation([
      { page: 'about', label: 'Me', header: true },
      { page: 'projects', label: null, header: true },
      { page: 'skills', label: null, header: false },
    ])
    expect(header.map((entry) => entry.label)).toEqual(['Me', 'Projects'])
    expect(keys(more)[0]).toBe('skills')
    expect(keys(more)).toContain('research')
    expect(header.length + more.length).toBe(NAV_ENTRIES.length)
  })

  it('ignores unknown and repeated rows, and links no empty section', () => {
    const { header, more } = buildNavigation(
      [
        { page: 'nowhere', label: null, header: true },
        { page: 'writing', label: null, header: true },
        { page: 'projects', label: 'A', header: true },
        { page: 'projects', label: 'B', header: true },
      ],
      ['writing'],
    )
    expect(header.map((entry) => entry.label)).toEqual(['A'])
    expect(keys(more)).not.toContain('writing')
  })

  it('marks the page itself, or the header entry it belongs to', () => {
    const { header } = buildNavigation([])
    expect(markedEntry(header, 'research')).toBe('research')
    expect(markedEntry(header, 'skills')).toBe('education')
    expect(markedEntry(header, 'contact')).toBeNull()
    expect(markedEntry([], 'skills')).toBeNull()
  })
})
