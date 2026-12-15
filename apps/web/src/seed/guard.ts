import type { Payload } from 'payload'

// ADR-0013: `pnpm seed` writes synthetic data only into a database that holds
// nothing else. The owner's content lives on the Neon `content` branch; if an
// env file ever points the seed there, it stops before writing anything.
//
// A database counts as non-synthetic when the Profile global holds a name
// other than the seed's, or Site settings holds a site name other than the
// seed's. Empty values (a fresh database) are allowed. Both the published
// version and the latest draft are checked. The message never repeats the
// stored values, so the owner's details are not printed.

export const SEED_OWNER_NAME = 'Demo Owner'
export const SEED_SITE_NAME = 'PrinceHQ (local demo)'

export class SeedRefused extends Error {
  constructor(reason: string) {
    super(`seed refused: ${reason}. This database holds non-synthetic content, so nothing was written (ADR-0013).`)
    this.name = 'SeedRefused'
  }
}

const isSet = (value: unknown): boolean => typeof value === 'string' && value.trim() !== ''

/** Why the seed must not run with these global values, or null when it may. */
export function nonSyntheticReason({ profileName, siteName }: { profileName: unknown; siteName: unknown }): string | null {
  if (isSet(profileName) && profileName !== SEED_OWNER_NAME) {
    return `the Profile global names someone other than the seed's "${SEED_OWNER_NAME}"`
  }
  if (isSet(siteName) && siteName !== SEED_SITE_NAME) {
    return `the Site settings name is not the seed's "${SEED_SITE_NAME}"`
  }
  return null
}

type GlobalReader = Pick<Payload, 'findGlobal'>

/** Throws SeedRefused when the database holds non-synthetic content. Reads only. */
export async function refuseNonSyntheticDatabase(payload: GlobalReader): Promise<void> {
  for (const draft of [false, true]) {
    const [profile, settings] = await Promise.all([
      payload.findGlobal({ slug: 'profile', draft, depth: 0 }),
      payload.findGlobal({ slug: 'site-settings', draft, depth: 0 }),
    ])
    const reason = nonSyntheticReason({ profileName: profile?.name, siteName: settings?.siteName })
    if (reason) throw new SeedRefused(reason)
  }
}
