import { describe, expect, it } from 'vitest'

import { numberInWords, plainList, plainPhrase, siteNameOf } from '@/content/format'
import { bandProject, HOME_SECTIONS, RETIRED_SECTIONS, SECTION_OPTIONS, sectionsFor } from '@/content/home'

// S2: the plain helpers behind the Studio II homepage.

const project = (slug: string, exhibits: string[] = []) => ({ slug, exhibits })

describe('bandProject()', () => {
  it('prefers the band’s slug, then the first project whose showcase exhibit belongs to the band', () => {
    const projects = [project('other', ['axiis-request']), project('axiis'), project('lab', ['fxil-overfit'])]
    expect(bandProject(projects, 'axiis')?.slug).toBe('axiis')
    expect(bandProject(projects, 'fxil')?.slug).toBe('lab')
    expect(bandProject(projects, 'princehq')).toBeNull()
    expect(bandProject([project('site', ['princehq-reader'])], 'princehq')?.slug).toBe('site')
  })
})

describe('home sections', () => {
  it('keeps every S1 value valid, so no stored row is lost, and offers the Studio II ones', () => {
    const values = SECTION_OPTIONS.map((option) => option.value)
    for (const section of [...HOME_SECTIONS, ...RETIRED_SECTIONS]) expect(values).toContain(section.value)
    expect(values.slice(0, 8)).toEqual(['hero', 'focus', 'flagships', 'feature', 'capabilities', 'record', 'credentials', 'contact'])
  })

  it('reads a retired section as its successors, and an unknown one as nothing', () => {
    expect(sectionsFor('flagships')).toEqual(['bench'])
    expect(sectionsFor('axiis')).toEqual(['bench'])
    expect(sectionsFor('credentials')).toEqual(['credentials'])
    expect(sectionsFor('method')).toEqual([])
    expect(sectionsFor('unknown')).toEqual([])
  })
})

describe('plain words', () => {
  it('joins lists and phrases as a sentence would', () => {
    expect(plainList(['Python', 'FastAPI', 'PostgreSQL'])).toBe('Python, FastAPI and PostgreSQL')
    expect(plainPhrase(['Machine learning', 'Data pipelines', 'LLM engineering'])).toBe('Machine learning, data pipelines and LLM engineering')
    expect(numberInWords(15)).toBe('fifteen')
    expect(numberInWords(22)).toBe('twenty-two')
    expect(numberInWords(31)).toBe('31')
  })

  it('names the site a verification link points at', () => {
    expect(siteNameOf('https://www.coursera.org/verify/X')).toBe('Coursera')
    expect(siteNameOf('https://learn.example.com/a')).toBe('Example')
    expect(siteNameOf('not a url')).toBeNull()
  })
})
