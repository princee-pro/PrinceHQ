import { describe, expect, it } from 'vitest'

import { slugify } from '@/content/format'
import { buildLearningMap, rowCentre } from '@/content/learning-map'

const skill = (slug: string) => ({ slug, name: slug.toUpperCase() })
const source = (id: string, skills: string[]) => ({ id, title: id, href: null, skills })
const project = (slug: string, skills: string[]) => ({ slug, title: slug, href: `/projects/${slug}`, skills })

describe('the learning map', () => {
  const map = buildLearningMap(
    [source('c1', ['a']), source('c2', ['b', 'a']), source('c3', ['hidden'])],
    [skill('b'), skill('a'), skill('unlinked')],
    [project('p', ['b', 'hidden']), project('q', ['unlinked'])],
  )

  it('draws only what is linked, and never a skill it was not given', () => {
    expect(map.sources.map((node) => node.id)).toEqual(['c1', 'c2'])
    expect(map.skills.map((node) => node.id)).toEqual(['s-a', 's-b'])
    expect(map.projects.map((node) => node.id)).toEqual(['p-p'])
    expect(JSON.stringify(map)).not.toContain('hidden')
  })

  it('follows a course to the projects its skills reach, and back, but not to its siblings', () => {
    expect([...map.sources[1].links].sort()).toEqual(['p-p', 's-a', 's-b'])
    expect([...map.projects[0].links].sort()).toEqual(['c2', 's-b'])
    expect([...map.skills[0].links].sort()).toEqual(['c1', 'c2'])
  })

  it('ends each line at the middle of its row', () => {
    expect(rowCentre(0, 2)).toBe(250)
    expect(map.right).toEqual([{ a: 's-b', b: 'p-p', y1: 750, y2: 500 }])
  })
})

it('makes URL segments from names', () => {
  expect(slugify('Systems analysis and design')).toBe('systems-analysis-and-design')
  expect(slugify(' Génie logiciel (C++) ')).toBe('genie-logiciel-c')
  expect(slugify('***')).toBe('')
})
