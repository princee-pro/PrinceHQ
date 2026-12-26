import { describe, expect, it } from 'vitest'

import { climbOf, putToUse, stepsOf } from '@/content/programme'
import { inOrder } from '@/content/record'

// What a programme's page derives from its courses (ADR-0031).

const skill = (slug: string) => ({ slug, name: slug.toUpperCase() })
const course = (id: number, completedOn: string | null, ...skills: string[]) => ({ id, title: `Course ${id}`, completedOn, skills: skills.map(skill) })
const names = (list: { slug: string }[]) => list.map(({ slug }) => slug)

describe('stepsOf', () => {
  it('says what each course added, and what it came back to', () => {
    const steps = stepsOf([course(1, '2025-01-01', 'git'), course(2, '2025-02-01', 'python', 'git'), course(3, '2025-03-01', 'python')])
    expect(steps.map(({ adds }) => names(adds))).toEqual([['git'], ['python'], []])
    expect(steps.map(({ again }) => names(again))).toEqual([[], ['git'], ['python']])
    expect(steps.map(({ sofar }) => sofar)).toEqual([1, 2, 2])
  })
  it('claims no order it does not know: without all dates nothing comes back', () => {
    const steps = stepsOf([course(1, null, 'git'), course(2, '2025-02-01', 'git')])
    expect(steps.map(({ adds }) => names(adds))).toEqual([['git'], ['git']])
    expect(steps.flatMap(({ again }) => again)).toEqual([])
  })
})

describe('inOrder', () => {
  it('goes from the first to the last, and on one day the narrower course before the wider', () => {
    expect(inOrder([course(3, '2025-10-21', 'a', 'b', 'c'), course(2, '2025-10-21', 'a'), course(1, '2025-08-06', 'a', 'b')]).map(({ id }) => id)).toEqual([1, 2, 3])
  })
  it('keeps the order it was given when a date is missing', () => {
    expect(inOrder([course(2, null), course(1, '2025-08-06')]).map(({ id }) => id)).toEqual([2, 1])
  })
})

describe('climbOf', () => {
  const courses = [course(1, '2025-08-06T00:00:00.000Z', 'a'), course(2, '2025-08-27', 'b', 'c'), course(3, '2025-09-04', 'c'), course(4, '2025-11-02', 'd')]
  it('stands each course on its day and rises only for new skills', () => {
    const climb = climbOf(courses, 100, 80)
    expect(climb?.points.map(({ adds }) => adds)).toEqual([1, 2, 0, 1])
    expect(climb?.points[0]).toMatchObject({ x: 0, y: 60 })
    expect(climb?.points[1].y).toBe(climb?.points[2].y)
    expect(climb?.points[3]).toMatchObject({ x: 100, y: 0 })
    expect(climb?.months.map(({ label }) => label)).toEqual(['Sept', 'Oct', 'Nov'].map((name) => (name === 'Sept' ? expect.stringMatching(/^Sept?$/) : name)))
  })
  it('draws nothing without dates, for a few courses, or for one day', () => {
    expect(climbOf(courses.slice(0, 3), 100, 80)).toBeNull()
    expect(climbOf([...courses, course(5, null, 'e')], 100, 80)).toBeNull()
    expect(climbOf(courses.map((item) => ({ ...item, completedOn: '2025-01-01' })), 100, 80)).toBeNull()
  })
})

describe('putToUse', () => {
  const projects = [
    { slug: 'study', skills: ['a', 'b'], built: false },
    { slug: 'one', skills: ['a'], built: true },
    { slug: 'two', skills: ['a', 'b'], built: true },
    { slug: 'none', skills: ['z'], built: true },
  ]
  const taught = [skill('a'), skill('b')]
  it('keeps a design apart from what exists, and the closest first', () => {
    const { built, designs } = putToUse(projects, taught)
    expect(built.map(({ project, shared }) => [project.slug, names(shared)])).toEqual([['two', ['a', 'b']], ['one', ['a']]])
    expect(designs.map(({ project }) => project.slug)).toEqual(['study'])
  })
  it('puts what the owner chose first, shared skills or not', () => {
    expect(putToUse(projects, taught, new Set(['none'])).built.map(({ project }) => project.slug)).toEqual(['none', 'two', 'one'])
  })
})
