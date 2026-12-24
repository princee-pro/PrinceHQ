import { describe, expect, it } from 'vitest'

import { formatPeriod } from '@/content/format'
import { buildLearningMap, neighbourhood } from '@/content/learning-map'
import { busiestSkill, contours, intervals, projectLinks, skillPairs } from '@/content/openings'
import { FIGURE_PARTS, PROJECT_FIGURES } from '@/content/project-figures'
import { readNext } from '@/content/projects'

const skill = (slug: string) => ({ slug, name: slug })

describe('the drawings of the page openings (ADR-0020)', () => {
  it('draws twenty intervals of which the marked ones really miss', () => {
    const rows = intervals()
    expect(rows).toHaveLength(20)
    expect(rows.filter((row) => row.misses)).toHaveLength(1)
    for (const { at, half, misses } of rows) expect(misses).toBe(at - half > 0 || at + half < 0)
    expect(intervals()).toEqual(rows)
  })

  it('joins skills by the projects that need both, and projects by shared skills', () => {
    const projects = [{ skills: ['a', 'b'] }, { skills: ['a', 'b', 'c'] }, { skills: ['d'] }]
    expect(skillPairs(['a', 'b', 'c', 'd'], projects)).toEqual([{ a: 0, b: 1, weight: 2 }])
    expect(projectLinks(projects)).toEqual([[0, 1]])
  })

  it('finds the busiest skill of the map', () => {
    const map = buildLearningMap([{ id: 'c1', title: 'One', href: null, skills: ['a', 'b'] }], [skill('a'), skill('b')], [{ slug: 'p', title: 'P', href: '/p', skills: ['b'] }])
    expect(busiestSkill(map)?.label).toBe('b')
  })

  it('closes a contour around a hill', () => {
    const [ring, none] = contours((x, y) => Math.exp(-((x - 50) ** 2 + (y - 50) ** 2) / 800), 100, 100, 5, [0.5, 2])
    expect(ring.length).toBeGreaterThan(100)
    expect(none).toBe('')
  })
})

describe('connections (ADR-0020)', () => {
  const sources = [
    { id: 'c1', title: 'Course 1', href: null, skills: ['a', 'b'] },
    { id: 'c2', title: 'Course 2', href: null, skills: ['z'] },
  ]
  const uses = [
    { slug: 'p1', title: 'P1', href: '/p1', skills: ['a'] },
    { slug: 'me', title: 'Me', href: '/me', skills: ['a', 'b', 'c'] },
  ]
  it('keeps what touches the record, every one of its skills, and not the record itself', () => {
    const map = neighbourhood([skill('a'), skill('b'), skill('c')], sources, uses, { leave: ['me'] })
    expect(map.sources.map((node) => node.label)).toEqual(['Course 1'])
    expect(map.skills.map((node) => node.label).sort()).toEqual(['a', 'b', 'c'])
    expect(map.projects.map((node) => node.label)).toEqual(['P1'])
  })

  it('reads next: the owner’s choice first, then the most shared skills, with the reason', () => {
    const project = (slug: string, ...skills: string[]) => ({ slug, title: slug, skills: skills.map(skill) })
    const all = [project('me', 'a', 'b'), project('near', 'a', 'b'), project('far', 'z'), project('one', 'a')]
    expect(readNext(all[0], all, ['far']).map((next) => [next.project.slug, next.shared])).toEqual([
      ['far', []],
      ['near', ['a', 'b']],
    ])
  })
})

describe('periods whose end is not settled (ADR-0020)', () => {
  it('claims nothing about an unknown end, and only the year when only the year is known', () => {
    expect(formatPeriod({ start: '2018-01', end: null, precision: 'month', endUnknown: true })).toBe('From January 2018')
    expect(formatPeriod({ start: '2020-09', end: '2022', precision: 'month', endPrecision: 'year' })).toBe('September 2020 to 2022')
  })
})

describe('the parts of the project drawings', () => {
  it('explains three or four parts of every drawing', () => {
    for (const { value } of PROJECT_FIGURES) {
      expect(FIGURE_PARTS[value].length, value).toBeGreaterThanOrEqual(3)
      expect(FIGURE_PARTS[value].length, value).toBeLessThanOrEqual(4)
    }
  })
})
