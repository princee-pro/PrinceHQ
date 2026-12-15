import { describe, expect, it, vi } from 'vitest'

import { nonSyntheticReason, refuseNonSyntheticDatabase, SEED_OWNER_NAME, SEED_SITE_NAME, SeedRefused } from '@/seed/guard'

// P2-03 section 4, ADR-0013: `pnpm seed` refuses a database that holds
// non-synthetic content, and writes nothing. The owner's values used here
// are invented placeholders.

type Globals = { profile: { published?: string; draft?: string }; site: { published?: string; draft?: string } }

/** A stand-in for payload.findGlobal: only reads, and records every call. */
function fakePayload(globals: Globals) {
  const findGlobal = vi.fn(async ({ slug, draft }: { slug: string; draft?: boolean }) => {
    const version = draft ? 'draft' : 'published'
    return slug === 'profile' ? { name: globals.profile[version] } : { siteName: globals.site[version] }
  })
  return { findGlobal } as unknown as Parameters<typeof refuseNonSyntheticDatabase>[0] & { findGlobal: typeof findGlobal }
}

describe('seed guard: the decision', () => {
  it("allows a fresh database and the seed's own values", () => {
    expect(nonSyntheticReason({ profileName: undefined, siteName: undefined })).toBeNull()
    expect(nonSyntheticReason({ profileName: '', siteName: '  ' })).toBeNull()
    expect(nonSyntheticReason({ profileName: SEED_OWNER_NAME, siteName: SEED_SITE_NAME })).toBeNull()
  })

  it('refuses another profile name or another site name', () => {
    expect(nonSyntheticReason({ profileName: 'Placeholder Person', siteName: SEED_SITE_NAME })).toMatch(/Profile/)
    expect(nonSyntheticReason({ profileName: SEED_OWNER_NAME, siteName: 'Placeholder Site' })).toMatch(/Site settings/)
  })

  it('never repeats the stored value in its message', () => {
    expect(nonSyntheticReason({ profileName: 'Placeholder Person', siteName: undefined })).not.toContain('Placeholder Person')
    expect(new SeedRefused('reason').message).toMatch(/nothing was written/)
  })
})

describe('seed guard: reading the database', () => {
  it('passes on the synthetic globals, reading both the published version and the draft', async () => {
    const payload = fakePayload({ profile: { published: SEED_OWNER_NAME, draft: SEED_OWNER_NAME }, site: { published: SEED_SITE_NAME } })
    await expect(refuseNonSyntheticDatabase(payload)).resolves.toBeUndefined()
    expect(payload.findGlobal.mock.calls.map(([args]) => `${args.slug}:${args.draft}`).sort()).toEqual([
      'profile:false',
      'profile:true',
      'site-settings:false',
      'site-settings:true',
    ])
  })

  it("refuses when the owner's name is in the published Profile", async () => {
    const payload = fakePayload({ profile: { published: 'Placeholder Person' }, site: {} })
    await expect(refuseNonSyntheticDatabase(payload)).rejects.toBeInstanceOf(SeedRefused)
  })

  it('refuses when only a draft holds a non-synthetic site name', async () => {
    const payload = fakePayload({ profile: {}, site: { published: SEED_SITE_NAME, draft: 'Placeholder Site' } })
    await expect(refuseNonSyntheticDatabase(payload)).rejects.toBeInstanceOf(SeedRefused)
  })
})
