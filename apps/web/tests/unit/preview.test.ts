import { readdirSync, statSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'

import { describe, expect, it, vi } from 'vitest'

import { globalPage, isPreviewCollection, isPreviewGlobal, recordPage, sitePathOnly } from '@/content/preview'
import { mayPreview, PUBLIC_ROUTES, readBoundaryConfig, withoutDraftCookies } from '@/server/host-boundary'
import { asIfPublished, grantFor, parseFocus, readGrant } from '@/server/preview'

vi.mock('@payload-config', () => ({ default: {} }))
vi.mock('next/headers', () => ({ cookies: vi.fn(), draftMode: vi.fn(), headers: vi.fn() }))

// ADR-0022: the preview belongs to the owner, on an admin host, on a page.

const boundary = readBoundaryConfig({ ADMIN_HOSTS: 'localhost:3000' })
const FRONTEND = resolve(import.meta.dirname, '../../src/app/(frontend)')

function routeHandlers(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) return routeHandlers(path)
    return name === 'route.ts' ? [`/${relative(FRONTEND, dir).replaceAll('\\', '/').replace(/\[[^\]]+\]/g, 'x')}`] : []
  })
}

describe('who may see a preview', () => {
  it('allows a page on an admin host, and nothing else', () => {
    expect(mayPreview('localhost:3000', 'GET', '/projects/axiis', boundary)).toBe(true)
    expect(mayPreview('LOCALHOST:3000', 'HEAD', '/', boundary)).toBe(true)
    for (const host of ['princehq.example', 'localhost:3001', '', null]) expect(mayPreview(host, 'GET', '/', boundary)).toBe(false)
    expect(mayPreview('localhost:3000', 'POST', '/contact', boundary)).toBe(false)
    expect(mayPreview('localhost:3000', 'GET', '/%E0%A4%A', boundary)).toBe(false)
  })

  it('covers every public address that is not a page, today and when one is added', () => {
    const handlers = routeHandlers(FRONTEND)
    expect(handlers.length).toBeGreaterThan(3)
    for (const path of handlers) expect(mayPreview('localhost:3000', 'GET', path, boundary), path).toBe(false)
    for (const path of PUBLIC_ROUTES) expect(mayPreview('localhost:3000', 'GET', `/${path}`, boundary)).toBe(false)
  })

  it('takes the draft cookies out and leaves the others', () => {
    expect(withoutDraftCookies('a=1; __prerender_bypass=secret; b=2')).toBe('a=1; b=2')
    expect(withoutDraftCookies('__next_preview_data=x')).toBe('')
    expect(withoutDraftCookies('a=1; not__prerender_bypass=2')).toBeNull()
    expect(withoutDraftCookies(null)).toBeNull()
  })
})

describe('what a preview changes', () => {
  const nobody = { focus: null, slug: null }
  it('marks a waiting change as published and leaves a private record private', () => {
    expect(asIfPublished({ _status: 'draft', visibility: 'public', title: 'A' }, nobody)).toMatchObject({ _status: 'published', visibility: 'public' })
    expect(asIfPublished({ _status: 'draft', visibility: 'private' }, nobody)).toEqual({ _status: 'draft', visibility: 'private' })
    expect(asIfPublished({ _status: 'draft', title: 'A setting' }, nobody)).toMatchObject({ _status: 'published' })
    expect(asIfPublished({ skills: [{ _status: 'draft', visibility: 'private' }, { _status: 'draft', visibility: 'public' }] }, nobody)).toEqual({
      skills: [{ _status: 'draft', visibility: 'private' }, { _status: 'published', visibility: 'public' }],
    })
  })

  it('shows the one private record that was asked for, and no other with the same number', () => {
    const asked = { focus: { collection: 'projects' as const, id: 7 }, slug: 'mine' }
    expect(asIfPublished({ id: 7, slug: 'mine', _status: 'draft', visibility: 'private' }, asked)).toMatchObject({ _status: 'published', visibility: 'public' })
    expect(asIfPublished({ id: 7, slug: 'a-skill', _status: 'published', visibility: 'private' }, asked)).toMatchObject({ visibility: 'private' })
  })

  it('does not change what it was given', () => {
    const doc = Object.freeze({ _status: 'draft', visibility: 'public' })
    asIfPublished(doc, nobody)
    expect(doc._status).toBe('draft')
  })
})

describe('where a preview opens', () => {
  it('knows the page of every kind of record, published or not', () => {
    const doc = { slug: 'x', _status: 'draft', visibility: 'private' }
    expect(recordPage('projects', doc)).toBe('/projects/x')
    expect(recordPage('skills', doc)).toBe('/skills/x')
    expect(recordPage('notes', doc)).toBe('/writing/x')
    expect(recordPage('credentials', doc)).toBe('/credentials')
    expect(recordPage('credentials', { ...doc, exhibit: true })).toBe('/credentials/x')
    expect(recordPage('rooms', { ...doc, project: { slug: 'p' } })).toBe('/projects/p/x')
    expect(recordPage('rooms', { ...doc, project: 4 })).toBeNull()
    expect(recordPage('materials', { ...doc, kind: 'notebook', project: { slug: 'p' } })).toBe('/projects/p')
    expect(recordPage('materials', { ...doc, kind: 'cv' })).toBe('/cv')
    expect(recordPage('materials', { ...doc, kind: 'document', project: null })).toBeNull()
    expect(recordPage('organizations', doc)).toBe('/experience')
    expect(recordPage('projects', { slug: '' })).toBeNull()
    expect(recordPage('projects', null)).toBeNull()
  })

  it('reads its own cookie and addresses strictly', () => {
    expect(parseFocus('projects:12')).toEqual({ collection: 'projects', id: 12 })
    for (const value of [undefined, '', 'users:1', 'projects:', 'projects:1x', 'projects:1:2', 'Projects:1']) expect(parseFocus(value)).toBeNull()
    expect(isPreviewCollection('users')).toBe(false)
    expect(isPreviewGlobal('toString')).toBe(false)
    expect(isPreviewGlobal('home') && globalPage('home')).toBe('/')
  })

  it('belongs to the account that opened it', () => {
    expect(readGrant(grantFor({ id: 1 }, 'projects:12'), { id: 1 })).toEqual({ focus: { collection: 'projects', id: 12 } })
    expect(readGrant(grantFor({ id: 1 }, null), { id: 1 })).toEqual({ focus: null })
    for (const [value, id] of [[grantFor({ id: 1 }, 'projects:12'), 2], [grantFor({ id: 11 }, null), 1], ['projects:12', 1], [undefined, 1], ['', 1]] as const) expect(readGrant(value, { id }), String(value)).toBeNull()
  })

  it('goes back to a page of this site and nowhere else', () => {
    expect(sitePathOnly('/projects/axiis?kind=research')).toBe('/projects/axiis?kind=research')
    for (const value of ['//evil.example', 'https://evil.example', '/\\evil', '/api/users', '/admin', '/a/../admin', '', null]) expect(sitePathOnly(value), String(value)).toBe('/')
  })
})
