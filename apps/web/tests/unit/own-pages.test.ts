import { readdirSync } from 'node:fs'

import { describe, expect, it } from 'vitest'

import nextConfig from '../../next.config'
import type { Entry } from '@/admin/content'
import { sitePath } from '@/admin/site-path'
import { count, only, siteTree } from '@/admin/site-tree'
import { Pages } from '@/collections/Pages'
import { buildNavigation, markedEntry } from '@/content/navigation'
import { isReserved, ownEntry, ownPath } from '@/content/own-pages'
import { recordPage } from '@/content/preview'

// Pages the owner makes himself (ADR-0035).

describe('their address', () => {
  it('never stands on one the site uses: its routes, moved addresses and public files', async () => {
    const folders = ['src/app/(frontend)', 'src/app/(payload)', 'public'].flatMap((folder) => readdirSync(folder, { withFileTypes: true }).filter((item) => item.isDirectory() || folder === 'public').map(({ name }) => name))
    const routes = folders.filter((name) => !/^[_([.]/.test(name)).map((name) => name.replace(/\..*$/, ''))
    const moved = ((await nextConfig.redirects?.()) ?? []).map(({ source }) => source.split('/')[1])
    // A name with an extension is never an address of ours, unless it is also the name before it.
    const used = [...new Set([...routes, ...moved])].filter((name) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(name))
    expect(used.filter((name) => !isReserved(name) && !['favicon', 'apple-icon', 'icon'].includes(name))).toEqual([])
  })

  it('is refused in the form', () => {
    const slug = Pages.fields.find((field) => 'name' in field && field.name === 'slug') as { validate: (value: string, options: object) => string | true }
    expect(slug.validate('projects', {})).toMatch(/uses this address itself/)
    expect(slug.validate('now', {})).toBe(true)
  })

  it.each([
    [{ slug: 'now', parent: null }, '/now'],
    [{ slug: '2025', parent: { slug: 'now' } }, '/now/2025'],
    [{ slug: '2025', parent: 4 }, null],
    [{ slug: '' }, null],
  ])('%o is %s', (doc, path) => {
    expect(recordPage('pages', doc)).toBe(path)
  })

  it('is public only while the page above it is', () => {
    const live = { slug: 'a', _status: 'published', visibility: 'public' }
    expect(sitePath('pages', { ...live, parent: { ...live, slug: 'now' } })).toBe('/now/a')
    expect(sitePath('pages', { ...live, parent: { ...live, slug: 'now', visibility: 'private' } })).toBeNull()
    expect(sitePath('pages', { ...live, parent: 4 })).toBeNull()
    expect(ownPath('a', 'now')).toBe('/now/a')
  })

  it('leads to the route that makes it, and nothing odd does', async () => {
    const { fallback } = (await nextConfig.rewrites?.()) as { fallback: { source: string }[] }
    const [one, two] = fallback.map(({ source }) => new RegExp(`^${source.replace(/:own\((.*)\)\/:page\((.*)\)/, '(?:$1)/(?:$2)').replace(/:own\((.*)\)/, '(?:$1)')}$`))
    expect(one.test('/now')).toBe(true)
    expect(two.test('/now/2025-review')).toBe(true)
    for (const odd of ['/not-found', '/wp-login.php', '/.env', '/Now', '/a--b', '/now/', '/now/a/b']) expect(one.test(odd) || two.test(odd), odd).toBe(false)
  })
})

describe('their place in the menu', () => {
  const page = { slug: 'now', label: 'Now', note: 'What I am doing.' }
  it('stands where he says', () => {
    const own = [ownEntry({ ...page, place: 'about' })!, ownEntry({ ...page, slug: 'hire', place: 'header' })!]
    const menu = buildNavigation([], [], own)
    expect(menu.header.at(-1)?.href).toBe('/hire')
    expect(menu.more.at(-1)).toMatchObject({ href: '/now', parent: 'about' })
    expect(markedEntry(menu.header, 'own:hire')).toBe('own:hire')
    expect(ownEntry({ ...page, place: 'footer' })).toBeNull()
    expect(ownEntry({ ...page, place: 'nowhere' })).toBeNull()
  })
})

describe('the tree of the site', () => {
  const entry = (collection: Entry['collection'], id: number, doc: object, more: Partial<Entry> = {}): Entry => {
    const latest = { id, visibility: 'public', _status: 'published', slug: `s${id}`, ...doc }
    return { collection, id, title: `T${id}`, state: 'published', visible: true, kept: false, updatedAt: '', latest, live: latest, above: null, ...more }
  }
  const parent = entry('pages', 1, { place: 'about' })
  const tree = siteTree(
    [parent, entry('pages', 2, { parent: 1 }, { above: parent.live }), entry('pages', 3, { place: 'footer' }), entry('projects', 4, { gallery: 'flagship' }), entry('rooms', 5, { project: 4 }, { visible: false, state: 'draft', live: null })],
    [],
  )
  const find = (title: string) => tree.flatMap(({ leaves }) => leaves).find((leaf) => leaf.title === title)

  it('puts every page where a visitor finds it', () => {
    expect(find('Projects')?.below[0]).toMatchObject({ title: 'T4', href: '/projects/s4', note: 'Flagship', below: [{ title: 'T5', href: null, state: 'draft' }] })
    expect(find('About')?.below[0]).toMatchObject({ title: 'T1', href: '/s1', below: [{ href: '/s1/s2' }] })
    expect(find('T3')).toMatchObject({ where: 'In the footer of every page' })
    expect(find('Writing')).toMatchObject({ href: null, where: 'Nowhere while it is empty' })
  })

  it('can show only what visitors cannot open, with the way down to it', () => {
    const closed = tree.flatMap(({ leaves }) => only(leaves, 'closed'))
    expect(closed.map(({ title }) => title).sort()).toEqual(['Guided tours', 'Projects', 'Writing'])
    expect(count(closed)).toEqual({ all: 5, open: 2, waiting: 1 })
  })
})
