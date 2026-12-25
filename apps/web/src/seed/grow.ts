import config from '@payload-config'
import { getPayload } from 'payload'

import { refuseNonSyntheticDatabase, SeedRefused } from './guard'

// `pnpm seed:grow` (after `pnpm seed`): the site as it may be in three years,
// in invented records, to see what becomes slow or unreadable before it does
// (docs/engineering/review-process.md). It refuses a database that holds
// anything but synthetic content, and does nothing the second time.

const SIZE = { skills: 120, organizations: 50, projects: 140, rooms: 420, notes: 160, credentials: 180, decisions: 60 } as const
const quiet = { context: { disableRevalidate: true } } as const
const shared = { _status: 'published', visibility: 'public', verification: 'unverified' } as const
const THINGS = ['harbour', 'orchard', 'signal', 'ledger', 'lantern', 'quarry', 'bridge', 'archive', 'compass', 'weather']
const WORK = ['forecast', 'search', 'planner', 'monitor', 'reader', 'model', 'atlas', 'notebook', 'router', 'scheduler']
const name = (n: number) => `Synthetic ${THINGS[n % 10]} ${WORK[Math.floor(n / 10) % 10]} ${n + 1}`
const SENTENCE = 'This record is invented. It stands for a text of ordinary length, with a question, a method and something that went wrong on the way.'

const text = (paragraphs: number) => ({
  root: { type: 'root', format: '' as const, indent: 0, version: 1, direction: 'ltr' as const, children: Array.from({ length: paragraphs }, () => ({ type: 'paragraph', format: '' as const, indent: 0, version: 1, direction: 'ltr' as const, textFormat: 0, children: [{ type: 'text', text: SENTENCE, format: 0, detail: 0, mode: 'normal' as const, style: '', version: 1 }] })) },
})

async function many<T>(count: number, make: (n: number) => Promise<T>): Promise<T[]> {
  const made: T[] = []
  for (let n = 0; n < count; n += 8) made.push(...(await Promise.all(Array.from({ length: Math.min(8, count - n) }, (_, i) => make(n + i)))))
  return made
}

const payload = await getPayload({ config })
try {
  await refuseNonSyntheticDatabase(payload)
  const { totalDocs } = await payload.count({ collection: 'projects', where: { slug: { equals: 'grown-1' } } })
  if (totalDocs > 0) console.log('This database has grown already. Nothing was written.')
  else {
    const skills = await many(SIZE.skills, (n) => payload.create({ collection: 'skills', data: { ...shared, name: `Synthetic skill ${n + 1}`, slug: `grown-${n + 1}`, discipline: 'ai-systems' }, ...quiet }))
    const organizations = await many(SIZE.organizations, (n) => payload.create({ collection: 'organizations', data: { ...shared, name: `Synthetic organisation ${n + 1}`, slug: `grown-${n + 1}` }, ...quiet }))
    const projects = await many(SIZE.projects, (n) =>
      payload.create({ collection: 'projects', data: { ...shared, title: name(n), slug: `grown-${n + 1}`, order: 1000 + n, gallery: 'collection', tier: 'standard', category: (['data-science', 'software-engineering', 'ai-ml'] as const)[n % 3], summary: SENTENCE, question: `What would the ${THINGS[n % 10]} need?`, body: text(3), skills: [skills[n % 120].id, skills[(n * 7) % 120].id], organizations: [organizations[n % 50].id] }, ...quiet }),
    )
    await many(SIZE.rooms, (n) => payload.create({ collection: 'rooms', data: { ...shared, title: `${['How it works', 'What it cost', 'Decisions'][Math.floor(n / 140)]}, ${THINGS[n % 10]} ${n + 1}`, slug: `grown-${n + 1}`, project: projects[n % 140].id, order: n, lede: SENTENCE, blocks: [{ blockType: 'narrative', body: text(8) }] }, ...quiet }))
    await many(SIZE.notes, (n) => payload.create({ collection: 'notes', data: { ...shared, title: `A synthetic note about the ${THINGS[n % 10]} ${n + 1}`, slug: `grown-${n + 1}`, kind: n % 3 === 0 ? 'essay' : 'note', publishedOn: new Date(Date.UTC(2027, n % 24, 1 + (n % 27))).toISOString(), summary: SENTENCE, body: text(12) }, ...quiet }))
    await many(SIZE.credentials, (n) => payload.create({ collection: 'credentials', data: { ...shared, title: `Synthetic course ${n + 1}`, slug: `grown-${n + 1}`, kind: 'single', status: 'completed', completedOn: new Date(Date.UTC(2027, n % 24, 5)).toISOString(), issuer: organizations[n % 50].id, skills: [skills[(n * 3) % 120].id], exhibit: true, narrative: SENTENCE }, ...quiet }))
    await many(SIZE.decisions, (n) => payload.create({ collection: 'decision-records', data: { ...shared, number: 1000 + n, title: `Synthetic decision ${n + 1}`, slug: `grown-${n + 1}`, decisionStatus: 'accepted', summary: SENTENCE }, ...quiet }))
    console.log(`Written: ${Object.entries(SIZE).map(([kind, count]) => `${count} ${kind}`).join(', ')}.`)
  }
} catch (error) {
  if (!(error instanceof SeedRefused)) throw error
  console.error(error.message)
  process.exitCode = 1
} finally {
  await payload.destroy()
}
process.exit()
