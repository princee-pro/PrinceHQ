import { existsSync } from 'node:fs'
import path from 'node:path'

import config from '@payload-config'
import { getPayload, type CollectionSlug, type Payload, type RequiredDataFromCollectionSlug, type Where } from 'payload'
import sharp from 'sharp'

import { DEFAULT_SECTIONS } from '@/content/home'
import { MEDIA_STATIC_DIR } from '@/content/media'

import { endpointId, PRODUCTION_ENDPOINT_ID } from '../../scripts/check-env.mjs'
import { refuseNonSyntheticDatabase, SEED_OWNER_NAME, SEED_SITE_NAME, SeedRefused } from './guard'

// `pnpm seed` (repository root): synthetic demo content for local development.
// Every value is invented and labelled as such; nothing describes the owner.
// Idempotent: records are matched by slug, title or role and updated in place.
//
// P1-01 cases: a public published flagship, a private flagship, a draft, a
// program with a private course, and a public project linked to a private
// skill and a private organization.
// P2-01 cases (task section 7): every wing and every block type. One flagship
// with every block, a programme with three public courses, two experience
// entries of different engagement types, one education entry with modules,
// two notes, three decision records, wing intros, and the section 10 globals
// (Contact with the test values the smoke test looks for, Profiles, About).
// P2-03 cases: an `order` on every record entry and project, a tool beside
// the skills, and an education entry with the status "attended". The record
// entries and projects keep their dates, so tests can prove that no date of
// education, work or projects is ever rendered (ADR-0013).
//
// ADR-0013: before writing anything, the seed refuses a database that holds
// non-synthetic content (src/seed/guard.ts).

const quiet = { context: { disableRevalidate: true } } as const
const published = { _status: 'published', verification: 'unverified' } as const

// The seeded private contact values. scripts/smoke-test.ps1 fails if any GET
// response contains either.
const SEED_CONTACT = { publicEmail: 'curator@example.invalid', whatsappNumber: '250700000000' } as const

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

/** The first day of a month ("2024-03") or a year ("2024"), as Payload stores dates. */
const on = (when: string) => new Date(`${when.length === 4 ? `${when}-01` : when}-01T00:00:00.000Z`).toISOString()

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

/** One block of each of the ten types (P2-01 section 3), all synthetic. */
function everyBlock() {
  return [
    {
      blockType: 'narrative' as const,
      heading: 'The problem (synthetic)',
      body: richText(
        'This narrative block is seed data. It shows a drop cap, a measure of about seventy characters and a pull quote.',
        'A second paragraph, so the measure and the rhythm can be judged. Nothing here describes a real project.',
      ),
      dropCap: true,
      pullQuote: 'A synthetic pull quote, set beside the text.',
    },
    {
      blockType: 'specimen' as const,
      heading: 'Specimen (synthetic)',
      specimenId: 'DEMO-EX-001',
      rows: [{ label: 'Catalogue', value: 'Seed data (synthetic)' }],
    },
    {
      blockType: 'diagram' as const,
      heading: 'Architecture (synthetic)',
      title: 'Demo system diagram (synthetic)',
      description: 'A synthetic three-layer system: two interfaces, a service and a store.',
      graph: {
        nodes: [
          { id: 'web', label: 'Web interface', group: 'Interface' },
          { id: 'admin', label: 'Admin interface', group: 'Interface' },
          { id: 'service', label: 'Content service', group: 'Service' },
          { id: 'store', label: 'Record store', group: 'Data' },
        ],
        edges: [
          { from: 'web', to: 'service', label: 'reads' },
          { from: 'admin', to: 'service', label: 'writes' },
          { from: 'service', to: 'store', label: null },
        ],
      },
    },
    {
      blockType: 'pipeline' as const,
      heading: 'Stages (synthetic)',
      stages: [
        { name: 'Collect', status: 'done' as const, description: 'Synthetic stage one.' },
        { name: 'Shape', status: 'in-progress' as const, description: 'Synthetic stage two.' },
        { name: 'Publish', status: 'planned' as const },
        { name: 'Automate', status: 'not-authorised' as const, description: 'Waiting for an owner decision (synthetic).' },
      ],
    },
    {
      blockType: 'principles' as const,
      heading: 'Principles (synthetic)',
      items: [
        { statement: 'One record, many views.', rationale: 'A synthetic rationale.' },
        { statement: 'Nothing private by accident.', rationale: 'Another synthetic rationale.' },
      ],
    },
    {
      blockType: 'figure' as const,
      heading: 'Interface (synthetic)',
      caption: 'A synthetic figure with no image: the plate shows its placeholder.',
      credit: 'Seed data',
      reconstruction: true,
    },
    // The P2-02 exhibits, shown through interfaceStudy blocks. The headings and
    // captions are seed text; the exhibits themselves come from src/exhibits.
    // Before P2-02 is merged, each shows its "in preparation" plate.
    {
      blockType: 'interfaceStudy' as const,
      heading: 'Interface study: console (seed)',
      exhibitKey: 'axiis-console',
      caption: 'Seed data: an interfaceStudy block showing the axiis-console exhibit.',
    },
    {
      blockType: 'interfaceStudy' as const,
      heading: 'Interface study: pipeline (seed)',
      exhibitKey: 'fxil-pipeline',
      caption: 'Seed data: an interfaceStudy block showing the fxil-pipeline exhibit.',
    },
    {
      blockType: 'metrics' as const,
      heading: 'Figures (synthetic)',
      items: [
        { value: 3, unit: 'layers', label: 'Demo layers (synthetic)', source: 'https://example.com/demo-source' },
        { value: 42, label: 'Demo count (synthetic)', source: 'Seed data, src/seed/index.ts' },
      ],
    },
    {
      blockType: 'evidence' as const,
      heading: 'Evidence (synthetic)',
      items: [
        { label: 'Demo repository (synthetic)', url: 'https://example.com/repo', kind: 'repository' as const },
        { label: 'Demo decision record (synthetic)', url: '/colophon#demo-adr-0001', kind: 'decision-record' as const },
      ],
    },
    {
      blockType: 'timeline' as const,
      heading: 'Milestones (synthetic)',
      entries: [
        { date: on('2024-03'), precision: 'month' as const, title: 'Started (synthetic)' },
        { date: on('2024-09'), precision: 'month' as const, title: 'First prototype (synthetic)', description: 'Synthetic.' },
        { date: on('2025'), precision: 'year' as const, title: 'Alpha (synthetic)' },
      ],
    },
  ]
}

async function seedCollections(payload: Payload): Promise<void> {
  const bySlug = (slug: string): Where => ({ slug: { equals: slug } })
  const byTitle = (title: string): Where => ({ title: { equals: title } })
  const byName = (name: string): Where => ({ name: { equals: name } })

  const publicOrg = await upsert(payload, 'organizations', byName('Example Lab (synthetic)'), {
    name: 'Example Lab (synthetic)',
    website: 'https://example.com',
    visibility: 'public',
    ...published,
  })
  const studioOrg = await upsert(payload, 'organizations', byName('Example Studio (synthetic)'), {
    name: 'Example Studio (synthetic)',
    website: 'https://example.com/studio',
    visibility: 'public',
    ...published,
  })
  const universityOrg = await upsert(payload, 'organizations', byName('Example University (synthetic)'), {
    name: 'Example University (synthetic)',
    website: 'https://example.com/university',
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
  const skillC = await upsert(payload, 'skills', bySlug('demo-skill-pipelines'), {
    name: 'Demo Skill: Pipelines (synthetic)',
    slug: 'demo-skill-pipelines',
    discipline: 'data-engineering',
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
  await upsert(payload, 'skills', bySlug('demo-tool-editor'), {
    name: 'Demo Tool: Editor (synthetic)',
    slug: 'demo-tool-editor',
    discipline: 'software-engineering',
    kind: 'tool',
    visibility: 'public',
    ...published,
  })

  // Wing A: flagships. The first one carries every block type.
  const flagship = await upsert(payload, 'projects', bySlug('demo-public-flagship'), {
    title: 'Demo Flagship (synthetic)',
    order: 1,
    slug: 'demo-public-flagship',
    gallery: 'flagship',
    tier: 'flagship',
    status: 'prototype',
    discipline: ['software-engineering', 'ai-systems'],
    role: 'Designer and builder (synthetic)',
    startDate: on('2024-03'),
    periodPrecision: 'month',
    summary: 'A synthetic flagship project for local development. Not real content.',
    body: richText(
      'This record is seed data. It exists so the public pages have something to render.',
      'It is published and public, so anonymous visitors may see it.',
    ),
    skills: [skillA, skillB],
    stack: [skillA, skillC],
    organizations: [publicOrg],
    links: [
      { label: 'Demo repository (synthetic)', url: 'https://example.com/repo', kind: 'repository' },
      { label: 'Demo documentation (synthetic)', url: 'https://example.com/docs', kind: 'documentation' },
    ],
    blocks: everyBlock(),
    visibility: 'public',
    sources: 'Synthetic: no source.',
    internalNotes: 'Synthetic internal note: must never appear on the public site.',
    ...published,
  })
  await upsert(payload, 'projects', bySlug('demo-flagship-two'), {
    title: 'Demo Flagship Two (synthetic)',
    order: 2,
    slug: 'demo-flagship-two',
    gallery: 'flagship',
    tier: 'flagship',
    status: 'alpha',
    discipline: ['data-engineering'],
    startDate: on('2023-05'),
    endDate: on('2024-01'),
    periodPrecision: 'month',
    summary: 'A second synthetic flagship, so the Work wing shows more than one entrance.',
    blocks: [
      {
        blockType: 'narrative',
        heading: 'Overview (synthetic)',
        body: richText('A short synthetic narrative for the second flagship.'),
      },
      // S1: the homepage showcases take their visual from these exhibits.
      {
        blockType: 'interfaceStudy',
        heading: 'Interface study: architecture (seed)',
        exhibitKey: 'axiis-architecture',
        caption: 'Seed data: an interfaceStudy block showing the axiis-architecture exhibit.',
      },
    ],
    visibility: 'public',
    ...published,
  })
  await upsert(payload, 'projects', bySlug('demo-flagship-three'), {
    title: 'Demo Flagship Three (synthetic)',
    order: 3,
    slug: 'demo-flagship-three',
    gallery: 'flagship',
    tier: 'flagship',
    status: 'concept',
    discipline: ['research'],
    startDate: on('2025'),
    periodPrecision: 'year',
    summary: 'A third synthetic flagship, with a year-precision period.',
    blocks: [
      {
        blockType: 'interfaceStudy',
        heading: 'Interface study: ledger (seed)',
        exhibitKey: 'princehq-ledger',
        caption: 'Seed data: an interfaceStudy block showing the princehq-ledger exhibit.',
      },
    ],
    visibility: 'public',
    ...published,
  })
  await upsert(payload, 'projects', bySlug('demo-private-flagship'), {
    title: 'Demo Private Flagship (synthetic)',
    order: 4,
    slug: 'demo-private-flagship',
    gallery: 'flagship',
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
      gallery: 'flagship',
      tier: 'flagship',
      status: 'concept',
      summary: 'Public but never published: must never appear on the public site.',
      visibility: 'public',
      verification: 'unverified',
      _status: 'draft',
    },
    { draft: true },
  )

  // Wing B: collections.
  await upsert(payload, 'projects', bySlug('demo-linked-private-skill'), {
    title: 'Demo Project With A Private Skill (synthetic)',
    order: 2,
    slug: 'demo-linked-private-skill',
    gallery: 'collection',
    tier: 'standard',
    status: 'in-use',
    discipline: ['software-engineering'],
    startDate: on('2022-02'),
    endDate: on('2022-11'),
    periodPrecision: 'month',
    summary: 'Public, and linked to a private skill and a private organization that must not be shown.',
    skills: [skillA, privateSkill],
    organizations: [publicOrg, privateOrg],
    visibility: 'public',
    ...published,
  })
  await upsert(payload, 'projects', bySlug('demo-cabinet-data'), {
    title: 'Demo Data Cabinet (synthetic)',
    order: 1,
    slug: 'demo-cabinet-data',
    gallery: 'collection',
    tier: 'standard',
    status: 'completed',
    discipline: ['data-engineering', 'ml-data-science'],
    startDate: on('2021'),
    endDate: on('2021'),
    periodPrecision: 'year',
    summary: 'A synthetic cabinet for the discipline and status filters.',
    skills: [skillC],
    visibility: 'public',
    ...published,
  })

  // Wing C: laboratory.
  await upsert(payload, 'projects', bySlug('demo-lab-idea'), {
    title: 'Demo Idea (synthetic)',
    order: 1,
    slug: 'demo-lab-idea',
    gallery: 'laboratory',
    labStatus: 'idea',
    tier: 'lab',
    status: 'concept',
    discipline: ['research'],
    summary: 'A synthetic idea on the laboratory bench.',
    visibility: 'public',
    ...published,
  })
  await upsert(payload, 'projects', bySlug('demo-lab-experiment'), {
    title: 'Demo Experiment (synthetic)',
    order: 2,
    slug: 'demo-lab-experiment',
    gallery: 'laboratory',
    labStatus: 'experiment',
    tier: 'lab',
    status: 'prototype',
    discipline: ['ai-systems'],
    startDate: on('2025-02'),
    periodPrecision: 'month',
    summary: 'A synthetic experiment, in progress.',
    visibility: 'public',
    ...published,
  })

  // Wing D: the archive. A programme with three public courses, one private
  // course, and a single credential whose ID stays hidden.
  const program = await upsert(payload, 'credentials', byTitle('Demo Program (synthetic)'), {
    title: 'Demo Program (synthetic)',
    slug: 'demo-program',
    kind: 'program',
    issuer: publicOrg,
    status: 'in-progress',
    exhibit: true,
    syllabus: [
      { topic: 'Demo topic one: foundations (synthetic)' },
      { topic: 'Demo topic two: practice (synthetic)' },
      { topic: 'Demo topic three: a capstone (synthetic)' },
    ],
    skills: [skillA, skillB],
    relatedProjects: [flagship],
    verificationUrl: 'https://example.com/verify/demo-program',
    visibility: 'public',
    ...published,
  })
  await upsert(payload, 'credentials', byTitle('Demo Course One (synthetic)'), {
    title: 'Demo Course One (synthetic)',
    slug: 'demo-course-one',
    kind: 'course',
    parent: program,
    issuer: publicOrg,
    status: 'completed',
    completedOn: on('2024-02'),
    exhibit: true,
    syllabus: [{ topic: 'Demo course topic (synthetic)' }],
    skills: [skillA],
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
  await upsert(payload, 'credentials', byTitle('Demo Course Three (synthetic)'), {
    title: 'Demo Course Three (synthetic)',
    slug: 'demo-course-three',
    kind: 'course',
    parent: program,
    issuer: publicOrg,
    status: 'completed',
    completedOn: on('2024-06'),
    verificationUrl: 'https://example.com/verify/demo-0003',
    visibility: 'public',
    ...published,
  })
  await upsert(payload, 'credentials', byTitle('Demo Course Four (synthetic)'), {
    title: 'Demo Course Four (synthetic)',
    slug: 'demo-course-four',
    kind: 'course',
    parent: program,
    issuer: publicOrg,
    status: 'in-progress',
    visibility: 'public',
    ...published,
  })
  await upsert(payload, 'credentials', byTitle('Demo Certificate (synthetic)'), {
    title: 'Demo Certificate (synthetic)',
    kind: 'single',
    issuer: publicOrg,
    status: 'completed',
    completedOn: on('2023-11'),
    credentialId: 'DEMO-HIDDEN-ID',
    publishCredentialId: false,
    visibility: 'public',
    ...published,
  })

  // Wing E: the record. Two education entries (one "attended"), two public
  // roles of different engagement types, and one private role.
  await upsert(payload, 'education', byTitle('Demo Degree (synthetic)'), {
    title: 'Demo Degree (synthetic)',
    order: 1,
    slug: 'demo-degree',
    level: 'bachelor',
    programme: 'Demo Programme in Systems (synthetic)',
    faculty: 'Faculty of Examples (synthetic)',
    institution: universityOrg,
    status: 'in-progress',
    startDate: on('2022-09'),
    periodPrecision: 'month',
    modules: [
      { name: 'Demo module: data structures (synthetic)' },
      { name: 'Demo module: distributed systems (synthetic)' },
      { name: 'Demo module: research methods (synthetic)' },
    ],
    roles: [{ role: 'Demo class representative (synthetic)' }],
    visibility: 'public',
    ...published,
  })
  await upsert(payload, 'education', byTitle('Demo School (synthetic)'), {
    title: 'Demo School (synthetic)',
    order: 2,
    slug: 'demo-school',
    level: 'secondary',
    institution: universityOrg,
    status: 'attended',
    startDate: on('2018-01'),
    endDate: on('2019-12'),
    periodPrecision: 'month',
    visibility: 'public',
    ...published,
  })
  await upsert(payload, 'experience', { role: { equals: 'Demo Engineer (synthetic)' } }, {
    role: 'Demo Engineer (synthetic)',
    order: 1,
    slug: 'demo-engineer',
    engagementType: 'contract-freelance',
    organization: studioOrg,
    orgUrl: 'https://example.com/studio',
    startDate: on('2023-01'),
    endDate: on('2024-06'),
    periodPrecision: 'month',
    location: 'Example City (synthetic)',
    mode: 'remote',
    titles: [{ title: 'Engineer (synthetic)' }, { title: 'Lead engineer (synthetic)' }],
    summary: 'A synthetic contract role with a case study.',
    methods: [{ method: 'Demo method: design reviews (synthetic)' }, { method: 'Demo method: test first (synthetic)' }],
    stack: [skillA, skillC],
    blocks: [
      {
        blockType: 'narrative',
        heading: 'Case study (synthetic)',
        body: richText('A synthetic case study, written in blocks like an exhibit.'),
      },
      {
        blockType: 'pipeline',
        heading: 'What was delivered (synthetic)',
        stages: [
          { name: 'Audit', status: 'done' },
          { name: 'Rebuild', status: 'done' },
          { name: 'Hand-over', status: 'done' },
        ],
      },
    ],
    confidentiality: 'Some details are left out at the client’s request (synthetic note).',
    referencesOnRequest: true,
    visibility: 'public',
    ...published,
  })
  await upsert(payload, 'experience', { role: { equals: 'Demo Analyst (synthetic)' } }, {
    role: 'Demo Analyst (synthetic)',
    order: 2,
    slug: 'demo-analyst',
    engagementType: 'programme-simulation',
    organization: publicOrg,
    organizationConfidential: true,
    startDate: on('2021'),
    endDate: on('2022'),
    periodPrecision: 'year',
    mode: 'hybrid',
    summary: 'A synthetic simulation programme with a confidential organisation and a year-precision period.',
    visibility: 'public',
    ...published,
  })
  await upsert(payload, 'experience', { role: { equals: 'Demo Role (synthetic)' } }, {
    role: 'Demo Role (synthetic)',
    order: 3,
    organization: privateOrg,
    organizationConfidential: true,
    summary: 'Synthetic experience record.',
    visibility: 'private',
    ...published,
  })

  // Wing F: writing. Two public notes and one private note.
  await upsert(payload, 'notes', bySlug('demo-note-one'), {
    title: 'Demo Essay (synthetic)',
    slug: 'demo-note-one',
    kind: 'essay',
    publishedOn: on('2024-05'),
    summary: 'A synthetic essay with a body and a principles block.',
    body: richText('A synthetic essay body.', 'Its second paragraph.'),
    blocks: [
      {
        blockType: 'principles',
        heading: 'Three rules (synthetic)',
        items: [{ statement: 'Write it down.' }, { statement: 'Link the evidence.' }, { statement: 'Say what is unknown.' }],
      },
    ],
    tags: ['demo', 'synthetic'],
    visibility: 'public',
    ...published,
  })
  await upsert(payload, 'notes', bySlug('demo-note-two'), {
    title: 'Demo Note (synthetic)',
    slug: 'demo-note-two',
    kind: 'note',
    publishedOn: on('2025-01'),
    summary: 'A short synthetic note.',
    body: richText('A short synthetic note.'),
    visibility: 'public',
    ...published,
  })
  await upsert(payload, 'notes', bySlug('demo-private-note'), {
    title: 'Demo Private Note (synthetic)',
    slug: 'demo-private-note',
    kind: 'note',
    summary: 'Published but private: must never appear on the public site.',
    visibility: 'private',
    ...published,
  })

  // Room H: the colophon's decision records.
  const decisions = [
    { number: 1, title: 'Demo decision: one content record (synthetic)', decisionStatus: 'accepted' as const },
    { number: 2, title: 'Demo decision: server-rendered pages (synthetic)', decisionStatus: 'accepted' as const },
    { number: 3, title: 'Demo decision: a later revision (synthetic)', decisionStatus: 'proposed' as const },
  ]
  for (const decision of decisions) {
    const slug = `demo-adr-${String(decision.number).padStart(4, '0')}`
    await upsert(payload, 'decision-records', bySlug(slug), {
      ...decision,
      slug,
      summary: 'A synthetic decision record for the colophon.',
      body: richText('Context, decision and consequences, all synthetic.'),
      visibility: 'public',
      ...published,
    })
  }
}

async function seedGlobals(payload: Payload): Promise<void> {
  await payload.updateGlobal({
    slug: 'profile',
    data: {
      name: SEED_OWNER_NAME,
      positioningLine: 'Synthetic profile for local development. Replace through the admin.',
      nowLine: 'seeded by pnpm seed',
      ...published,
    },
    ...quiet,
  })
  await payload.updateGlobal({
    slug: 'site-settings',
    data: {
      siteName: SEED_SITE_NAME,
      ownerName: 'Demo Owner (synthetic)',
      description: 'Local development site with synthetic content.',
      footerNote: 'Synthetic seed data',
      _status: 'published',
    },
    ...quiet,
  })

  const intro = (wing: string) => ({ intro: `The ${wing}, filled with synthetic seed data.` })
  await payload.updateGlobal({
    slug: 'wings',
    data: {
      atrium: { label: 'Atrium · Floor plan (synthetic)', intro: 'A synthetic floor plan. Every room below holds seed data only.' },
      work: intro('flagship galleries'),
      collections: intro('collections'),
      laboratory: intro('laboratory'),
      archive: intro('archive of credentials'),
      record: intro('record'),
      writing: intro('writing wing'),
      about: { intro: 'A synthetic portrait of a synthetic maker.' },
      colophon: {
        intro: 'How this demo is built (synthetic).',
        team: [
          { member: 'Demo Owner (synthetic)', responsibility: 'Decides and merges' },
          { member: 'Demo Agent (synthetic)', responsibility: 'Builds on a task branch' },
        ],
        governance: [{ rule: 'One task, one branch (synthetic).' }, { rule: 'No invented facts (synthetic).' }],
      },
      correspondence: { intro: 'A synthetic desk. Messages are stored privately; nothing is emailed.' },
      ask: { intro: 'Search the synthetic record.' },
      _status: 'published',
    },
    ...quiet,
  })

  await payload.updateGlobal({
    slug: 'contact',
    data: {
      ...SEED_CONTACT,
      bookingUrl: 'https://example.com/book',
      bookingLabel: 'Book a 30-minute conversation',
      timezoneLabel: 'Example City · UTC+2 (synthetic)',
      openTo: [{ line: 'Demo collaborations (synthetic)' }, { line: 'Demo questions about the record (synthetic)' }],
      showOpenTo: true,
      _status: 'published',
    },
    ...quiet,
  })

  await payload.updateGlobal({
    slug: 'profiles',
    data: {
      entries: [
        { network: 'Code (synthetic)', url: 'https://example.com/code', placements: ['header', 'footer', 'contact'], order: 1 },
        { network: 'Network (synthetic)', url: 'https://example.com/network', placements: ['footer', 'contact'], order: 2 },
        // An empty URL never renders.
        { network: 'Empty (synthetic)', url: '', placements: ['footer'], order: 3 },
      ],
      _status: 'published',
    },
    ...quiet,
  })

  await payload.updateGlobal({
    slug: 'about',
    data: {
      blocks: [
        {
          blockType: 'narrative',
          body: richText(
            'The demo owner is a synthetic person who keeps this synthetic museum.',
            'This third-person narrative is seed data and describes nobody.',
          ),
          dropCap: true,
        },
      ],
      location: 'Example City (synthetic)',
      languages: [
        { language: 'Demo language one (synthetic)', level: 'native' },
        { language: 'Demo language two (synthetic)', level: 'professional' },
      ],
      interests: [{ interest: 'Demo interest (synthetic)' }, { interest: 'Another demo interest (synthetic)' }],
      _status: 'published',
    },
    ...quiet,
  })
}

// S1: the homepage's portrait slot gets a generated abstract texture, never
// a photograph of a person. It is drawn here, so no image file enters Git.
// S1-C1: a light field over the whole frame, with dark contour lines round
// the focal point, so the hero's composition can be judged. Any brightness
// is safe: the contrast test checks a white pixel behind the text at every
// scrim strength (DESIGN.md §2.2).
const TEXTURE_ALT = 'Abstract generated texture (synthetic seed image, not a photograph)'
const TEXTURE_NAME = 'seed-texture-synthetic-topography.webp'
const TEXTURE_CONTOURS = Array.from(
  { length: 18 },
  (_, ring) => `<ellipse cx="1560" cy="560" rx="${120 + ring * 115}" ry="${80 + ring * 78}"/>`,
).join('')
const TEXTURE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="2400" height="1600" viewBox="0 0 2400 1600">
  <defs>
    <radialGradient id="glow" cx="65%" cy="35%" r="75%">
      <stop offset="0" stop-color="#f3efe7"/>
      <stop offset="0.5" stop-color="#b5afa4"/>
      <stop offset="1" stop-color="#6f6a62"/>
    </radialGradient>
    <filter id="grain" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.0035 0.012" numOctaves="4" seed="11"/>
      <feColorMatrix type="saturate" values="0"/>
    </filter>
  </defs>
  <rect width="2400" height="1600" fill="url(#glow)"/>
  <g fill="none" stroke="#151716" stroke-opacity="0.75" stroke-width="6" transform="rotate(-10 1560 560)">${TEXTURE_CONTOURS}</g>
  <rect width="2400" height="1600" filter="url(#grain)" opacity="0.18"/>
</svg>`

async function seedTexture(payload: Payload): Promise<number> {
  const data = await sharp(Buffer.from(TEXTURE_SVG)).webp({ quality: 80 }).toBuffer()
  const file = { data, mimetype: 'image/webp', name: TEXTURE_NAME, size: data.length }
  const existing = await payload.find({
    collection: 'media',
    where: { alt: { equals: TEXTURE_ALT } },
    limit: 1,
    depth: 0,
    pagination: false,
  })
  const found = existing.docs[0]
  // The database is shared between worktrees, the files are not: upload again
  // when this worktree's media folder lacks the file, or holds an older drawing.
  const current = found?.filename?.startsWith(TEXTURE_NAME.replace(/\.webp$/, '')) === true
  if (found?.filename && current && existsSync(path.resolve(MEDIA_STATIC_DIR, found.filename))) return found.id
  const write = found
    ? payload.update({ collection: 'media', id: found.id, data: { alt: TEXTURE_ALT, visibility: 'public' }, file, ...quiet })
    : payload.create({ collection: 'media', data: { alt: TEXTURE_ALT, visibility: 'public' }, file, ...quiet })
  return (await write).id
}

async function seedHome(payload: Payload): Promise<void> {
  const texture = await seedTexture(payload)
  const projects = await payload.find({
    collection: 'projects',
    where: { slug: { in: ['demo-public-flagship', 'demo-flagship-two', 'demo-flagship-three'] } },
    limit: 3,
    depth: 0,
    pagination: false,
    select: { slug: true },
  })
  const idOf = (slug: string) => projects.docs.find((doc) => doc.slug === slug)?.id
  // Showcases in this order: the AXIIS-style exhibit, the FXIL-style
  // exhibit, then the PrinceHQ ledger as the featured entry.
  const featured = ['demo-flagship-two', 'demo-public-flagship', 'demo-flagship-three'].flatMap((slug) => idOf(slug) ?? [])
  await payload.updateGlobal({
    slug: 'home',
    data: {
      positioning: 'A synthetic positioning line for local development: systems, data and interfaces.',
      description: 'Seed data. The homepage shows invented content only; the owner replaces it through the admin.',
      primaryAction: { label: 'Explore the work', target: 'work' },
      secondaryAction: { label: 'Read the record', target: 'record' },
      portrait: texture,
      portraitFocusX: 65,
      portraitFocusY: 35,
      showPortrait: true,
      // The lightest scrim, so the stand-in can be judged; the contrast test
      // covers every strength.
      scrim: 'soft',
      focusItems: [
        { label: 'Building (synthetic)', line: 'A synthetic line about the current build.', target: 'work' },
        { label: 'Writing (synthetic)', line: 'A synthetic line about the notes.', target: 'writing' },
        { label: 'Record (synthetic)', line: 'A synthetic line pointing at the record.', target: 'record' },
      ],
      featuredProjects: featured,
      sections: DEFAULT_SECTIONS.map((section) => ({ section, visible: true })),
      // Full, so every controller can be checked in development.
      motionLevel: 'full',
      effects: { magnetic: true, spotlight: true, tilt: true, cursor: true, drift: true, reveal: true },
      _status: 'published',
    },
    ...quiet,
  })
}

refuseProduction()
const payload = await getPayload({ config })
try {
  await refuseNonSyntheticDatabase(payload)
  await seedCollections(payload)
  await seedGlobals(payload)
  await seedHome(payload)
  // Totals let a second run show that nothing was duplicated.
  const slugs = [
    'organizations',
    'skills',
    'projects',
    'credentials',
    'education',
    'experience',
    'notes',
    'decision-records',
  ] as const
  const totals = await Promise.all(
    slugs.map(async (collection) => `${collection}=${(await payload.count({ collection })).totalDocs}`),
  )
  payload.logger.info(`seed: synthetic demo content is in place (${totals.join(' ')})`)
} catch (error) {
  if (!(error instanceof SeedRefused)) throw error
  payload.logger.error(error.message)
  process.exitCode = 1
} finally {
  await payload.destroy()
}
