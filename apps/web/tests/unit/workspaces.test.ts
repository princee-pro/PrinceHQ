import { describe, expect, it } from 'vitest'

import { locate, placeOf, WORKSPACES } from '@/admin/workspaces'
import config from '@payload-config'

const places = WORKSPACES.flatMap(({ places: inside }) => inside)

describe('the workspaces of the Control Room (ADR-0025)', () => {
  it('holds every collection and every global exactly once', async () => {
    const { collections, globals } = await config
    const own = collections.map(({ slug }) => slug).filter((slug) => !slug.startsWith('payload-'))
    expect(places.flatMap(({ collection }) => (collection ? [collection] : [])).sort()).toEqual([...own].sort())
    expect(places.flatMap(({ global }) => (global ? [global] : [])).sort()).toEqual(globals.map(({ slug }) => slug).sort())
  })

  it('uses one name for one thing: the navigation says what the edit view says', async () => {
    const { collections, globals } = await config
    for (const { slug, labels } of collections) if (!slug.startsWith('payload-')) expect([slug, labels.plural]).toEqual([slug, placeOf(slug as Parameters<typeof placeOf>[0]).label])
    for (const { slug, label } of globals) expect([slug, label]).toEqual([slug, placeOf(slug as Parameters<typeof placeOf>[0]).label])
  })

  it('knows where every page of the Control Room belongs', () => {
    expect(locate('/admin')).toMatchObject({ workspace: 'overview', place: { label: 'Today' } })
    expect(locate('/admin/studio/library')).toEqual({ workspace: 'library', place: null })
    expect(locate('/admin/collections/rooms/12/versions')).toMatchObject({ workspace: 'work', place: { label: 'Project pages' } })
    expect(locate('/admin/globals/contact')).toMatchObject({ workspace: 'people', place: { label: 'Contact page' } })
    // "files" is no part of "filesystem".
    expect(locate('/admin/collections/filesystem')).toEqual({ workspace: 'overview', place: null })
    expect(locate('/admin/account')).toEqual({ workspace: 'system', place: null })
  })
})
