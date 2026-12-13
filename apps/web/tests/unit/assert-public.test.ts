import { describe, expect, it } from 'vitest'

import {
  assertPublic,
  isEligible,
  PublicDataViolation,
  publicRelation,
  publicRelations,
  sanitizeRichText,
} from '@/server/public-data/eligibility'

const publicDoc = { id: 1, _status: 'published', visibility: 'public', title: 'Example' }
const draftDoc = { id: 2, _status: 'draft', visibility: 'public' }
const privateDoc = { id: 3, _status: 'published', visibility: 'private' }

describe('assertPublic', () => {
  it('returns a published and public document', () => {
    expect(assertPublic(publicDoc, 'project')).toBe(publicDoc)
  })

  it.each([
    ['draft', draftDoc],
    ['private', privateDoc],
    ['missing status', { visibility: 'public' }],
    ['missing visibility', { _status: 'published' }],
    ['a bare ID', 42],
    ['null', null],
    ['an array', [publicDoc]],
  ])('throws for %s', (_label, value) => {
    expect(() => assertPublic(value, 'project')).toThrow(PublicDataViolation)
  })

  it('checks media by visibility only, and globals by status only', () => {
    expect(isEligible({ visibility: 'public' }, 'unversioned')).toBe(true)
    expect(isEligible({ visibility: 'private' }, 'unversioned')).toBe(false)
    expect(isEligible({ _status: 'published' }, 'global')).toBe(true)
    expect(isEligible({ _status: 'draft' }, 'global')).toBe(false)
    expect(() => assertPublic({ _status: 'draft' }, 'profile', 'global')).toThrow(PublicDataViolation)
  })
})

describe('publicRelation and publicRelations', () => {
  it('keeps eligible populated relationships', () => {
    expect(publicRelation(publicDoc)).toBe(publicDoc)
    expect(publicRelations([publicDoc])).toEqual([publicDoc])
  })

  it('drops private, draft and unpopulated relationships without throwing', () => {
    expect(publicRelation(privateDoc)).toBeNull()
    expect(publicRelation(draftDoc)).toBeNull()
    expect(publicRelation(7)).toBeNull()
    expect(publicRelation(undefined)).toBeNull()
    expect(publicRelations([publicDoc, privateDoc, draftDoc, 9, null])).toEqual([publicDoc])
    expect(publicRelations('not an array')).toEqual([])
  })

  it('drops private media', () => {
    expect(publicRelation({ visibility: 'private', url: '/x.png' }, 'unversioned')).toBeNull()
  })
})

describe('sanitizeRichText', () => {
  const text = (value: string) => ({ type: 'text', text: value, version: 1 })
  const doc = {
    root: {
      type: 'root',
      version: 1,
      children: [
        { type: 'paragraph', version: 1, children: [text('kept')] },
        { type: 'upload', version: 1, relationTo: 'media', value: { id: 5, visibility: 'private' } },
        { type: 'relationship', version: 1, relationTo: 'projects', value: 9 },
        { type: 'block', version: 1, fields: {} },
        {
          type: 'paragraph',
          version: 1,
          children: [
            { type: 'link', version: 1, fields: { linkType: 'internal', doc: { value: 9 } }, children: [text('internal')] },
            { type: 'link', version: 1, fields: { linkType: 'custom', url: 'https://example.com' }, children: [text('external')] },
          ],
        },
      ],
    },
  }

  it('removes upload, relationship and block nodes and unwraps internal links', () => {
    const result = sanitizeRichText(doc)
    const json = JSON.stringify(result)
    expect(json).not.toContain('"upload"')
    expect(json).not.toContain('"relationship"')
    expect(json).not.toContain('"block"')
    expect(json).not.toContain('"linkType":"internal"')
    expect(json).toContain('"text":"internal"')
    expect(json).toContain('https://example.com')
    expect(json).toContain('"text":"kept"')
  })

  it('does not mutate its input', () => {
    const before = JSON.stringify(doc)
    sanitizeRichText(doc)
    expect(JSON.stringify(doc)).toBe(before)
  })

  it('returns null for missing or malformed values', () => {
    expect(sanitizeRichText(null)).toBeNull()
    expect(sanitizeRichText({})).toBeNull()
  })
})
