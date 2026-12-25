import { describe, expect, it } from 'vitest'

import { constraints, nodes, overview } from '@/exhibits/axiis-architecture/data'
import { STAGE_STATUS, stages } from '@/exhibits/fxil-pipeline/data'
import { numberInWords, plainList, plainPhrase, siteNameOf } from '@/content/format'
import { bandProject, HOME_SECTIONS, RETIRED_SECTIONS, SECTION_OPTIONS, sectionsFor } from '@/content/home'

// S2: the plain helpers behind the Studio II homepage.

const project = (slug: string, exhibits: string[] = []) => ({ slug, exhibits })

describe('bandProject()', () => {
  it('prefers the band’s slug, then the first project whose showcase exhibit belongs to the band', () => {
    const projects = [project('other', ['axiis-architecture']), project('axiis'), project('lab', ['axiis-console', 'fxil-pipeline'])]
    expect(bandProject(projects, 'axiis')?.slug).toBe('axiis')
    expect(bandProject(projects, 'fxil')?.slug).toBe('lab')
    expect(bandProject(projects, 'princehq')).toBeNull()
    expect(bandProject([project('site', ['princehq-ledger'])], 'princehq')?.slug).toBe('site')
  })
})

describe('home sections', () => {
  it('keeps every S1 value valid, so no stored row is lost, and offers the Studio II ones', () => {
    const values = SECTION_OPTIONS.map((option) => option.value)
    for (const section of [...HOME_SECTIONS, ...RETIRED_SECTIONS]) expect(values).toContain(section.value)
    expect(values.slice(0, 8)).toEqual(['hero', 'focus', 'flagships', 'feature', 'capabilities', 'record', 'credentials', 'contact'])
  })

  it('reads a retired section as its successors, and an unknown one as nothing', () => {
    expect(sectionsFor('flagships')).toEqual(['axiis', 'fxil'])
    expect(sectionsFor('credentials')).toEqual([])
    expect(sectionsFor('method')).toEqual(['method'])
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

describe('the AXIIS and FXIL homepage data', () => {
  it('draws only modules the architecture has, with the approval gate between reasoning and control', () => {
    const names = overview.rows.map((row) => row.name)
    expect(names).toEqual(['Interfaces', 'Reasoning', 'Approval gate', 'Control', 'Memory'])
    for (const row of overview.rows) {
      const ids = row.kind === 'gate' ? [row.node] : row.modules.map((module) => module.node)
      for (const id of ids) expect(Object.keys(nodes)).toContain(id)
    }
    expect(constraints).toHaveLength(5)
  })

  it('names every stage briefly and maps every status to a label', () => {
    for (const stage of stages) {
      expect(stage.name.length).toBeGreaterThan(0)
      expect(stage.subtitle.length).toBeGreaterThan(0)
      expect(STAGE_STATUS[stage.status].label.length).toBeGreaterThan(0)
    }
    expect(stages.map((stage) => STAGE_STATUS[stage.status].label)).toEqual([
      'Partly built',
      'Open',
      'Open',
      'Foundations exist',
      'Planned',
      'Planned',
      'Not authorised',
    ])
  })
})
