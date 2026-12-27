import { describe, expect, it } from 'vitest'

import type { Entry } from '@/admin/content'
import { skillHints, twins } from '@/admin/suggest'
import { waysToSay } from '@/content/ways-to-say'

// Help that needs no model (ADR-0029): it may be silent, and it may not be silly.

const skill = (id: number, title: string, searchTerms: string | null = null) => ({ id, title, latest: { searchTerms } })
const entry = (id: number, title: string, latest: Record<string, unknown> = {}): Entry => ({ id, collection: 'credentials', title, state: 'published', visible: true, above: null, kept: false, updatedAt: '', latest, live: null })

describe('skills a record names', () => {
  const skills = [skill(1, 'Python'), skill(2, 'Retrieval-augmented generation (RAG)'), skill(3, 'Git and GitHub'), skill(4, 'React'), skill(5, 'Deployment and monitoring', 'observability'), skill(6, 'Demo (synthetic)')]

  it('knows the other names of a skill, and takes no remark for a name', () => {
    expect(waysToSay('Retrieval-augmented generation (RAG)')).toEqual(['Retrieval-augmented generation', 'RAG'])
    expect(waysToSay('Git and GitHub')).toEqual(['Git and GitHub', 'GitHub'])
    expect(waysToSay('Demo (synthetic)')).toEqual(['Demo'])
    expect(waysToSay('Docker', 'containers, images')).toEqual(['Docker', 'containers', 'images'])
  })
  it('finds whole words, says which one, and puts the title first', () => {
    const record = { title: 'Python for Data Science', narrative: 'We built a RAG pipeline and kept it on GitHub. A reaction is not a framework.' }
    expect(skillHints(record, skills)).toEqual([
      { id: 1, name: 'Python', because: 'Python' },
      { id: 3, name: 'Git and GitHub', because: 'GitHub' },
      { id: 2, name: 'Retrieval-augmented generation (RAG)', because: 'RAG' },
    ])
  })
  it('leaves out what is linked, in either field, as a number or a record', () => {
    expect(skillHints({ title: 'Python and React', skills: [1], stack: [{ id: 4 }] }, skills)).toEqual([])
  })
  it('listens to the pages of a project, and not to its private notes', () => {
    expect(skillHints({ title: 'A project', internalNotes: 'React later' }, skills, [{ lede: 'Observability first.' }]).map(({ id }) => id)).toEqual([5])
  })
})

describe('the same record a second time', () => {
  it('sees the same proof under another spelling of its address', () => {
    const one = entry(1, 'Course one', { verificationUrl: 'https://www.example.org/verify/AB1/' })
    expect(twins(one, [one, entry(2, 'Something else', { verificationUrl: 'http://example.org/verify/ab1' })])).toEqual([{ title: 'Something else', href: '/admin/collections/credentials/2', because: 'the same link' }])
  })
  it('sees nearly the same name, and leaves a series alone', () => {
    const one = entry(1, 'Machine Learning with Python')
    expect(twins(one, [one, entry(2, 'Machine learning with Python.')])).toHaveLength(1)
    expect(twins(one, [one, entry(3, 'Machine Learning with R'), entry(4, 'Data Analysis with Python')])).toEqual([])
  })
  it('compares records of one kind, and pages of one project', () => {
    const page = (id: number, project: number): Entry => ({ ...entry(id, 'Where it stands today', { project }), collection: 'rooms' })
    expect(twins(page(1, 7), [page(1, 7), page(2, 8), entry(3, 'Where it stands today')])).toEqual([])
  })
})
