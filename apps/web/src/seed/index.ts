import config from '@payload-config'
import { getPayload, type CollectionSlug, type Payload, type RequiredDataFromCollectionSlug, type Where } from 'payload'

import { endpointId, PRODUCTION_ENDPOINT_ID } from '../../scripts/check-env.mjs'

// `pnpm seed` (repository root): synthetic demo content for local development.
// Every value is invented and labelled as such; nothing describes the owner.
// Idempotent: records are matched by slug or title and updated in place.
// Covers the P1-01 cases: a public published flagship, a private flagship, a
// draft, a program with two courses (one private), and a public project
// linked to a private skill.

const quiet = { context: { disableRevalidate: true } } as const
const published = { _status: 'published', verification: 'unverified' } as const

function refuseProduction(): void {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('seed refused: NODE_ENV is production')
  }
  for (const name of ['DATABASE_URL', 'DATABASE_URL_UNPOOLED']) {
    if (endpointId(process.env[name]) === PRODUCTION_ENDPOINT_ID) {
      throw new Error(`seed refused: ${name} points at the Neon production branch`)
    }
  }
}

function paragraph(text: string) {
  return {
    type: 'paragraph',
    version: 1,
    format: '',
    indent: 0,
    direction: 'ltr',
    textFormat: 0,
    textStyle: '',
    children: [{ type: 'text', version: 1, text, format: 0, style: '', mode: 'normal', detail: 0 }],
  }
}

function richText(...paragraphs: string[]) {
  return {
    root: { type: 'root', version: 1, format: '', indent: 0, direction: 'ltr', children: paragraphs.map(paragraph) },
  } as const
}

async function upsert<S extends CollectionSlug>(
  payload: Payload,
  collection: S,
  where: Where,
  data: RequiredDataFromCollectionSlug<S>,
  options: { draft?: boolean } = {},
): Promise<number> {
  const existing = await payload.find({ collection, where, limit: 1, depth: 0, draft: true, pagination: false })
  const found = existing.docs[0] as { id: number } | undefined
  const draft = options.draft === true
  // The Local API's overloads cannot be resolved for a generic slug; the data is typed by the caller.
  const write = found
    ? payload.update({ collection, id: found.id, data: data as never, draft, ...quiet })
    : payload.create({ collection, data: data as never, draft: draft as true, ...quiet })
  return ((await write) as { id: number }).id
}

async function seed(payload: Payload): Promise<void> {
  const bySlug = (slug: string): Where => ({ slug: { equals: slug } })
  const byTitle = (title: string): Where => ({ title: { equals: title } })
  const byName = (name: string): Where => ({ name: { equals: name } })

  const publicOrg = await upsert(payload, 'organizations', byName('Example Lab (synthetic)'), {
    name: 'Example Lab (synthetic)',
    website: 'https://example.com',
    visibility: 'public',
    ...published,
  })
  const privateOrg = await upsert(payload, 'organizations', byName('Confidential Client (synthetic)'), {
    name: 'Confidential Client (synthetic)',
    visibility: 'private',
    internalNotes: 'Synthetic private organization: must never appear on the public site.',
    ...published,
  })

  const skillA = await upsert(payload, 'skills', bySlug('demo-skill-systems'), {
    name: 'Demo Skill: Systems (synthetic)',
    slug: 'demo-skill-systems',
    discipline: 'software-engineering',
    visibility: 'public',
    ...published,
  })
  const skillB = await upsert(payload, 'skills', bySlug('demo-skill-models'), {
    name: 'Demo Skill: Models (synthetic)',
    slug: 'demo-skill-models',
    discipline: 'ai-systems',
    visibility: 'public',
    ...published,
  })
  const privateSkill = await upsert(payload, 'skills', bySlug('demo-skill-private'), {
    name: 'Demo Private Skill (synthetic)',
    slug: 'demo-skill-private',
    discipline: 'research',
    visibility: 'private',
    ...published,
  })

  await upsert(payload, 'projects', bySlug('demo-public-flagship'), {
    title: 'Demo Flagship (synthetic)',
    slug: 'demo-public-flagship',
    tier: 'flagship',
    status: 'prototype',
    summary: 'A synthetic flagship project for local development. Not real content.',
    body: richText(
      'This record is seed data. It exists so the public pages have something to render.',
      'It is published and public, so anonymous visitors may see it.',
    ),
    skills: [skillA, skillB],
    organizations: [publicOrg],
    visibility: 'public',
    sources: 'Synthetic: no source.',
    internalNotes: 'Synthetic internal note: must never appear on the public site.',
    ...published,
  })
  await upsert(payload, 'projects', bySlug('demo-private-flagship'), {
    title: 'Demo Private Flagship (synthetic)',
    slug: 'demo-private-flagship',
    tier: 'flagship',
    status: 'concept',
    summary: 'Published but private: must never appear on the public site.',
    visibility: 'private',
    ...published,
  })
  await upsert(
    payload,
    'projects',
    bySlug('demo-draft'),
    {
      title: 'Demo Draft (synthetic)',
      slug: 'demo-draft',
      tier: 'flagship',
      status: 'concept',
      summary: 'Public but never published: must never appear on the public site.',
      visibility: 'public',
      verification: 'unverified',
      _status: 'draft',
    },
    { draft: true },
  )
  await upsert(payload, 'projects', bySlug('demo-linked-private-skill'), {
    title: 'Demo Project With A Private Skill (synthetic)',
    slug: 'demo-linked-private-skill',
    tier: 'standard',
    status: 'in-use',
    summary: 'Public, and linked to a private skill and a private organization that must not be shown.',
    skills: [skillA, privateSkill],
    organizations: [publicOrg, privateOrg],
    visibility: 'public',
    ...published,
  })

  const program = await upsert(payload, 'credentials', byTitle('Demo Program (synthetic)'), {
    title: 'Demo Program (synthetic)',
    kind: 'program',
    issuer: publicOrg,
    status: 'in-progress',
    visibility: 'public',
    ...published,
  })
  await upsert(payload, 'credentials', byTitle('Demo Course One (synthetic)'), {
    title: 'Demo Course One (synthetic)',
    kind: 'course',
    parent: program,
    issuer: publicOrg,
    status: 'completed',
    credentialId: 'DEMO-0001',
    publishCredentialId: true,
    verificationUrl: 'https://example.com/verify/demo-0001',
    visibility: 'public',
    ...published,
  })
  await upsert(payload, 'credentials', byTitle('Demo Course Two, private (synthetic)'), {
    title: 'Demo Course Two, private (synthetic)',
    kind: 'course',
    parent: program,
    status: 'in-progress',
    visibility: 'private',
    ...published,
  })
  await upsert(payload, 'credentials', byTitle('Demo Certificate (synthetic)'), {
    title: 'Demo Certificate (synthetic)',
    kind: 'single',
    issuer: publicOrg,
    status: 'completed',
    credentialId: 'DEMO-HIDDEN-ID',
    publishCredentialId: false,
    visibility: 'public',
    ...published,
  })

  await upsert(payload, 'education', byTitle('Demo Degree (synthetic)'), {
    title: 'Demo Degree (synthetic)',
    institution: publicOrg,
    status: 'in-progress',
    visibility: 'public',
    ...published,
  })
  const demoRole = 'Demo Role (synthetic)'
  await upsert(payload, 'experience', { role: { equals: demoRole } }, {
    role: demoRole,
    organization: privateOrg,
    organizationConfidential: true,
    summary: 'Synthetic experience record.',
    visibility: 'private',
    ...published,
  })

  await payload.updateGlobal({
    slug: 'profile',
    data: {
      name: 'Demo Owner',
      positioningLine: 'Synthetic profile for local development. Replace through the admin.',
      nowLine: 'seeded by pnpm seed',
      ...published,
    },
    ...quiet,
  })
  await payload.updateGlobal({
    slug: 'site-settings',
    data: {
      siteName: 'PrinceHQ (local demo)',
      description: 'Local development site with synthetic content.',
      footerNote: 'Synthetic seed data',
      _status: 'published',
    },
    ...quiet,
  })
}

refuseProduction()
const payload = await getPayload({ config })
try {
  await seed(payload)
  // Totals let a second run show that nothing was duplicated.
  const slugs = ['organizations', 'skills', 'projects', 'credentials', 'education', 'experience'] as const
  const totals = await Promise.all(
    slugs.map(async (collection) => `${collection}=${(await payload.count({ collection })).totalDocs}`),
  )
  payload.logger.info(`seed: synthetic demo content is in place (${totals.join(' ')})`)
} finally {
  await payload.destroy()
}
