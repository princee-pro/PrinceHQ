import { describe, expect, it } from 'vitest'

import { sitePath } from '@/admin/site-path'

// P2-03 section 1.5: "View on site" links only a published, public record
// with a page, never a draft or a private record.

const live = { _status: 'published', visibility: 'public', slug: 'an-entry' }

describe('view on site', () => {
  it('links each collection to its public page', () => {
    expect(sitePath('projects', live)).toBe('/projects/an-entry')
    expect(sitePath('notes', live)).toBe('/writing/an-entry')
    expect(sitePath('education', live)).toBe('/education/an-entry')
    expect(sitePath('experience', live)).toBe('/experience/an-entry')
    expect(sitePath('credentials', { ...live, exhibit: true })).toBe('/credentials/an-entry')
  })

  it('links a page of a room under its project, and only while that project is public (ADR-0021)', () => {
    const project = { ...live, slug: 'a-project' }
    expect(sitePath('rooms', { ...live, project })).toBe('/projects/a-project/an-entry')
    expect(sitePath('rooms', { ...live, project: { ...project, visibility: 'private' } })).toBeNull()
    expect(sitePath('rooms', { ...live, project: 7 })).toBeNull()
    expect(sitePath('rooms', { ...live, project: null })).toBeNull()
  })

  it('never links a draft, a private record or a record without a page', () => {
    expect(sitePath('projects', { ...live, _status: 'draft' })).toBeNull()
    expect(sitePath('projects', { ...live, visibility: 'private' })).toBeNull()
    expect(sitePath('projects', { ...live, slug: '' })).toBeNull()
    expect(sitePath('projects', { ...live, slug: null })).toBeNull()
    expect(sitePath('credentials', live)).toBeNull()
    expect(sitePath('notes', null)).toBeNull()
  })
})
