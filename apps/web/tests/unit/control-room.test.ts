import type { FlattenedField } from 'payload'
import { describe, expect, it } from 'vitest'

import { changesBetween, sayValue } from '@/admin/changes'
import type { Asset, Doc, Entry } from '@/admin/content'
import { ago, waits } from '@/admin/content'
import { buildItems, find } from '@/admin/find'
import { addressWorks, findProblems, type HealthInput } from '@/admin/health'
import type { ControlIndex, IndexRecord } from '@/admin/index-shape'
import { waitingIn } from '@/admin/index-shape'
import { onTheSite, publications, statusSentence } from '@/admin/overview'
import { addressesOf, referencesOf } from '@/admin/relations'
import { recordRows, shelves } from '@/admin/studio'
import { waysToPublish } from '@/admin/ways'
import { workspaceOf } from '@/admin/workspaces'

let next = 1
function entry(collection: Entry['collection'], title: string, live: Doc | null, extra: Partial<Entry> = {}): Entry {
  const id = extra.id ?? next++
  const latest = { ...(live ?? {}), title, id }
  return { collection, id, title, state: live ? 'published' : 'draft', visible: live !== null && live.visibility !== 'private', kept: false, updatedAt: '2026-12-20T10:00:00.000Z', latest, live: live ? { visibility: 'public', updatedAt: '2026-12-20T10:00:00.000Z', ...live, id, title } : null, above: null, ...extra }
}
const asset = (id: number, title: string): Asset => ({ id, collection: 'media', title, filename: `${title}.webp`, type: 'image/webp', bytes: 51_200, updatedAt: '', visible: true, preview: null, doc: {} })
const health = (input: Partial<HealthInput>) =>
  findProblems({ entries: [], globals: [], assets: [], references: new Map(), onDisk: () => true, pages: new Set(['/', '/projects/axiis', '/education/unilak']), now: new Date('2026-12-25').getTime(), ...input }).filter(({ check }) => check !== 'empty')

describe('the overview', () => {
  it('says in one sentence what waits', () => {
    expect(statusSentence(0, 0)).toBe('Everything is live. Nothing waits for you.')
    expect(statusSentence(1, 0)).toBe('One change is not on the site yet.')
    expect(statusSentence(12, 2)).toBe('12 changes are not on the site yet, and two messages are unread.')
  })

  it('counts each kind by itself: roles are roles, not everything on the same page', () => {
    const counts = onTheSite([
      entry('experience', 'Engineer', {}),
      entry('experience', 'Founder', {}),
      entry('experience', 'Hidden', { visibility: 'private' }),
      entry('credentials', 'Programme', { kind: 'program' }),
      entry('credentials', 'Course', { kind: 'course' }),
      entry('credentials', 'Course two', { kind: 'course' }),
      entry('education', 'School', {}),
      entry('projects', 'AXIIS', { gallery: 'flagship' }),
      entry('projects', 'Study', { gallery: 'collection' }),
    ])
    const says = Object.fromEntries(counts.map((count) => [count.label, count.says]))
    expect(says.Experience).toBe('two roles')
    expect(says.Education).toBe('one school')
    expect(says.Certificates).toBe('one, and two courses inside them')
    expect(says.Projects).toBe('one flagship, 1 in the library')
    expect(says.Writing).toBe('no article yet')
  })

  it('takes records published together as one event', () => {
    const batches = publications([{ title: 'B', at: '2026-12-24T10:05:00Z' }, { title: 'A', at: '2026-12-24T10:00:00Z' }, { title: 'B', at: '2026-12-24T09:59:00Z' }, { title: 'C', at: '2026-12-23T10:00:00Z' }], 5)
    expect(batches.map(({ titles }) => titles)).toEqual([['B', 'A'], ['C']])
  })

  it('does not nag about a draft he keeps private', () => {
    expect(waits({ state: 'draft', kept: true })).toBe(false)
    expect(waits({ state: 'changed', kept: false })).toBe(true)
  })

  it('tells time as a person does', () => {
    const now = new Date('2026-12-25T12:00:00Z').getTime()
    expect(ago('2026-12-25T11:59:50Z', now)).toBe('just now')
    expect(ago('2026-12-25T11:00:00Z', now)).toBe('1 hour ago')
    expect(ago('2026-12-24T11:00:00Z', now)).toBe('yesterday')
    expect(ago('2026-11-02T11:00:00Z', now)).toBe('2 Nov 2026')
  })
})

describe('the buttons of a waiting change', () => {
  it('put first what the draft asks for, and ask twice before the other one', () => {
    expect(waysToPublish('draft', null, 'public').map((way) => way?.mode)).toEqual(['publish-public', 'publish-private'])
    expect(waysToPublish('draft', null, 'private')).toEqual([
      { mode: 'publish-private', label: 'Publish, keep it private', confirm: false },
      { mode: 'publish-public', label: 'Publish and show it', confirm: true },
    ])
    expect(waysToPublish('changed', 'public', 'public')).toHaveLength(1)
    expect(waysToPublish('changed', 'public', 'private')[0]).toEqual({ mode: 'publish-private', label: 'Take it off the site', confirm: true })
    expect(waysToPublish('changed', 'private', 'private')[1]?.confirm).toBe(true)
  })
})

describe('what a draft would change', () => {
  const fields = [
    { name: 'summary', type: 'textarea' },
    { name: 'offerDownload', type: 'checkbox', label: 'Offer it for download' },
    { name: 'blocks', type: 'blocks' },
    { name: 'internalNotes', type: 'textarea' },
  ] as unknown as FlattenedField[]

  it('names each field, before and after, and leaves private notes and row ids out', () => {
    const live = { summary: 'Old', offerDownload: false, blocks: [{ id: 'a', text: 'x' }], internalNotes: 'one' }
    expect(changesBetween(fields, live, { summary: 'New', offerDownload: true, blocks: [{ id: 'b', text: 'x' }], internalNotes: 'two' })).toEqual([
      { field: 'summary', label: 'Summary', before: 'Old', after: 'New' },
      { field: 'offerDownload', label: 'Offer it for download', before: 'Off', after: 'On' },
    ])
  })

  it('shows what changed inside a list, and says so when no words did', () => {
    const between = (before: unknown[], after: unknown[]) => changesBetween(fields, { blocks: before }, { blocks: after }).map((change) => [change.before, change.after])
    expect(between([{ text: 'x' }], [{ text: 'y' }])).toEqual([['x', 'y']])
    expect(between([{ text: 'x' }], [{ text: 'x' }, { text: 'New part' }])).toEqual([['1 item', '2 items, with New part']])
    expect(between([{ text: 'x', wide: 1 }], [{ text: 'x', wide: 2 }])).toEqual([[null, 'Changed inside']])
  })

  it('names the records that came and went', () => {
    const skills = [{ name: 'skills', type: 'relationship', relationTo: 'skills', hasMany: true }, { name: 'parent', type: 'relationship', relationTo: 'credentials' }] as unknown as FlattenedField[]
    const nameOf = (collection: string, id: number) => new Map([['skills:1', 'Python'], ['skills:2', 'SQL'], ['credentials:7', 'A programme']]).get(`${collection}:${id}`) ?? 'a record that is gone'
    expect(changesBetween(skills, { skills: [1, 9], parent: null }, { skills: [1, 2], parent: 7 }, nameOf)).toEqual([
      { field: 'skills', label: 'Skills', before: '2 items, with a record that is gone', after: '2 items, with SQL' },
      { field: 'parent', label: 'Parent', before: null, after: 'A programme' },
    ])
    expect(changesBetween(skills, { skills: [1, 2] }, { skills: [2, 1] }, nameOf)[0]).toMatchObject({ after: 'The same, in another order' })
  })

  it('opens a long text where it parts from the other', () => {
    const start = 'The same words again and again. '.repeat(12)
    const [change] = changesBetween(fields, { summary: `${start}It ended here.` }, { summary: `${start}It went on.` })
    expect(change.before).toMatch(/^….*It ended here\.$/)
    expect(change.after).toMatch(/^….*It went on\.$/)
  })

  it('treats empty and missing as the same, and cuts a long text', () => {
    expect(changesBetween(fields, { summary: '' }, { summary: null })).toEqual([])
    expect(sayValue('a'.repeat(400))).toHaveLength(160)
    expect(sayValue('2026-12-24T00:00:00.000Z')).toBe('2026-12-24')
  })
})

describe('references', () => {
  const fields = [
    { type: 'tabs', tabs: [{ label: 'One', fields: [{ name: 'skills', type: 'relationship', relationTo: 'skills', hasMany: true }] }] },
    { type: 'row', fields: [{ name: 'cover', type: 'upload', relationTo: 'media' }] },
    { name: 'blocks', type: 'blocks', blocks: [{ slug: 'gallery', fields: [{ name: 'items', type: 'array', fields: [{ name: 'image', type: 'upload', relationTo: 'media' }] }] }] },
    { name: 'about', type: 'relationship', relationTo: ['projects', 'notes'] },
  ] as unknown as Parameters<typeof referencesOf>[0]

  it('finds them in tabs, rows, blocks and lists, read with or without their records', () => {
    expect(referencesOf(fields, { skills: [3, { id: 4 }], cover: 9, blocks: [{ blockType: 'gallery', items: [{ image: { id: 8 } }] }, { blockType: 'gone' }], about: { relationTo: 'notes', value: 5 } })).toEqual([
      { to: 'skills', id: 3, field: 'skills' },
      { to: 'skills', id: 4, field: 'skills' },
      { to: 'media', id: 9, field: 'cover' },
      { to: 'media', id: 8, field: 'blocks.items.image' },
      { to: 'notes', id: 5, field: 'about' },
    ])
  })

  it('collects addresses, and none from private notes', () => {
    expect(addressesOf({ links: [{ url: 'https://a.example/x', label: 'A' }], body: { root: { children: [{ fields: { url: '/projects/axiis' } }] } }, internalNotes: { url: '/secret' } })).toEqual(['https://a.example/x', '/projects/axiis'])
  })
})

describe('website health', () => {
  it('knows which addresses can work', () => {
    const pages = new Set(['/', '/projects/axiis', '/education/unilak'])
    for (const good of ['https://github.com/princee-pro', '/projects/axiis?x=1#layers', '/education/unilak/statistics', 'mailto:a@b.example']) expect([good, addressWorks(good, pages)]).toEqual([good, true])
    for (const bad of ['http://plain.example/', '//host.example/x', '/projects/gone', 'www.example.com', 'javascript:alert(1)']) expect([bad, addressWorks(bad, pages)]).toEqual([bad, false])
  })

  it('finds a broken link, a private reference, a page without its project, and dates that run backwards', () => {
    const hidden = entry('projects', 'Private one', { visibility: 'private', summary: 'x' })
    const page = entry('projects', 'Public one', { summary: 'x', links: [{ url: '/projects/gone' }], startDate: '2026-05-01', endDate: '2026-01-01' })
    const orphan = entry('rooms', 'Lost page', { lede: 'x' }, { visible: false })
    const found = health({ entries: [hidden, page, orphan], references: new Map([[`projects:${page.id}`, [{ to: 'projects', id: hidden.id, field: 'related' }]]]) })
    expect(found.map(({ check, record, level }) => [check, record, level])).toEqual([
      ['address', 'Public one', 'broken'],
      ['hidden', 'Public one', 'broken'],
      ['dates', 'Public one', 'broken'],
      ['orphan', 'Lost page', 'broken'],
    ])
  })

  it('keeps the same name for a finding, so that setting it aside lasts', () => {
    const run = () => health({ entries: [entry('projects', 'No summary', {}, { id: 77 })] })
    expect(run().map(({ id }) => id)).toEqual(['text:projects:77'])
    expect(run()).toEqual(run())
  })

  it('takes the proof of the courses for the proof of their programme', () => {
    const programme = entry('credentials', 'Programme', { kind: 'program', status: 'completed', completedOn: '2025-11-02' })
    expect(health({ entries: [programme] }).map(({ check }) => check)).toEqual(['proof'])
    expect(health({ entries: [programme, entry('credentials', 'Course', { kind: 'course', status: 'completed', completedOn: '2025-10-02', parent: programme.id, verificationUrl: 'https://coursera.org/verify/X' })] })).toEqual([])
  })

  it('suggests a skill that the text of a project or of its pages names, as a whole word', () => {
    const skill = (title: string) => entry('skills', title, {})
    const project = entry('projects', 'Shop', { summary: 'A shop with React inside.' })
    const room = entry('rooms', 'How', { lede: 'It scaled well.', project: project.id, blocks: [{ blockType: 'text', body: 'Rust never sleeps, and Reactive is a word.' }] })
    const [react, rust, scale, sql] = ['React', 'Rust', 'Scala', 'SQL'].map(skill)
    const found = health({ entries: [project, room, react, rust, scale, sql], references: new Map([[`projects:${project.id}`, [{ to: 'skills', id: rust.id, field: 'skills' }]], ['x', [react, scale, sql].map(({ id }) => ({ to: 'skills', id, field: 'skills' }))]]) })
    expect(found.filter(({ check }) => check !== 'thin').map(({ check, says }) => [check, says])).toEqual([['connect', 'mentions React, and is not linked to it.']])
  })

  it('asks for the file, then for each check, then for the decision', () => {
    const material = (fields: Doc) => health({ entries: [entry('materials', 'Notebook', { summary: 'x', ...fields })] }).map(({ says }) => says)
    expect(material({})).toEqual(['has no file yet.'])
    expect(material({ file: 1, checkedPrivacy: true })[0]).toContain('Two of its checks')
    expect(material({ file: 1, checkedPrivacy: true, checkedLicence: true, checkedPublication: true })[0]).toContain('switched off')
    expect(material({ file: 1, offerDownload: true })).toEqual([])
  })

  it('names the schools and roles that name no skill, and is quiet where they do', () => {
    const [school, role, full] = [entry('education', 'Diploma', { modules: [{}, {}] }), entry('experience', 'Freelancer', {}), entry('experience', 'Engineer', {})]
    const to = (...ids: number[]) => ids.map((id) => ({ to: 'skills' as const, id, field: 'stack' }))
    const found = health({ entries: [school, role, full], references: new Map([[`experience:${role.id}`, to(901)], [`experience:${full.id}`, to(901, 902)]]) }).filter(({ check }) => check === 'taught')
    expect(found.map(({ record, says }) => `${record} ${says}`)).toEqual(['Diploma lists 2 subjects, and none of them names a skill it taught.', 'Freelancer names one skill only. What else did you use there?'])
  })

  it('asks whether something is still true, as often as he asked, and again the time after', () => {
    const weeks = (count: number) => new Date(new Date('2026-12-25').getTime() - count * 7 * 24 * 3_600_000).toISOString()
    const at = (collection: Entry['collection'], title: string, count: number, fields: Doc = {}) => entry(collection, title, { summary: 'x', lede: 'x', updatedAt: weeks(count), ...fields })
    const found = health({ entries: [at('pages', 'Now', 7, { showUpdated: true }), at('pages', 'Fresh', 4, { showUpdated: true }), at('projects', 'Shop', 20), at('projects', 'Asked', 20, { remind: '13' }), at('projects', 'Long ago', 60), at('rooms', 'Never asked', 90, { project: 1 })] }).filter(({ check }) => check === 'stale' || check === 'old')
    expect(found.map(({ check, record, says }) => `${check}: ${record} ${says}`)).toEqual(['stale: Now shows that it was last changed 7 weeks ago.', 'old: Asked was last changed 20 weeks ago, and you asked to look at it every 13. Is it still true?', 'old: Long ago was last changed 60 weeks ago. Is it still true?'])
    // "Still true" is an answer for this time: after another half year it is a new question.
    expect(found[2].id).toMatch(/:2$/)
  })

  it('sees a state that no longer fits its dates, and a course that does not fit its programme', () => {
    const programme = entry('credentials', 'Programme', { kind: 'program', status: 'completed', startedOn: '2025-05-01', completedOn: '2025-11-02', verificationUrl: 'https://issuer.example/1' })
    const course = (title: string, completedOn: string | null) => entry('credentials', title, { kind: 'course', status: 'completed', parent: programme.id, completedOn })
    const found = health({ entries: [programme, course('Early', '2025-03-01'), course('Last day', '2025-11-02'), course('No day', null), entry('education', 'Finished', { overview: 'x', status: 'in-progress', startDate: '2020-01-01', endDate: '2024-01-01' }), entry('education', 'Going on', { overview: 'x', status: 'in-progress', startDate: '2025-09-01' })] })
    expect(found.map(({ check, record, says }) => `${check}: ${record} ${says}`)).toEqual(['unsettled: Programme has 1 completed course without a day of completion.', 'dates: Early was completed before its programme began.', 'unsettled: Finished is called in progress, and its last month is over.'])
  })

  it('sees a page with little on it, unless there is something to look at, and an organisation nobody names', () => {
    const page = (title: string, blocks: Doc[]) => entry('pages', title, { lede: 'x', blocks })
    const words = (count: number) => Array.from({ length: count }, () => 'word').join(' ')
    const found = health({ entries: [page('Empty', []), page('Short', [{ blockType: 'principles', items: [{ statement: words(12) }] }]), page('Drawn', [{ blockType: 'diagram', title: 'x' }]), page('Full', [{ blockType: 'principles', items: [{ statement: words(80) }] }]), entry('organizations', 'Nobody', {})] })
    expect(found.map(({ check, record, says }) => `${check}: ${record} ${says}`)).toEqual(['thin: Empty has nothing on it below its opening.', 'thin: Short has 12 words below its opening, and nothing to look at.', 'unused: Nobody is an organisation that no record names.'])
  })

  it('sees a picture that is missing, and one that nothing uses', () => {
    const [lost, spare, used] = [asset(1, 'lost'), asset(2, 'spare'), asset(3, 'used')]
    const found = health({ assets: [lost, spare, used], onDisk: ({ id }) => id !== 1, references: new Map([['global:home', [{ to: 'media', id: 3, field: 'portrait' }]]]) })
    expect(found.map(({ check, record }) => [check, record])).toEqual([['lost', 'lost'], ['unused', 'spare']])
  })
})

describe('a workspace', () => {
  it('lists a project with its pages below it, and says who uses a picture', () => {
    const flagship = entry('projects', 'AXIIS', { gallery: 'flagship', order: 20, slug: 'axiis' })
    const study = entry('projects', 'A study', { gallery: 'collection', order: 1, slug: 'study' })
    const page = entry('rooms', 'How it works', { project: flagship.id, order: 1, slug: 'how' })
    const rows = recordRows(workspaceOf('work'), [study, page, flagship])
    expect(rows.map(({ title, child }) => [title, child])).toEqual([['AXIIS', false], ['How it works', true], ['A study', false]])
    expect(rows[1]).toMatchObject({ under: 'AXIIS', type: 'project page' })
  })

  it('puts a picture on the shelf of what uses it, and keeps a place for a certificate without one', () => {
    const uses = new Map([['global:home', [{ to: 'media', id: 5, field: 'portrait' }]], ['credentials:8', [{ to: 'media', id: 6, field: 'certificateImage' }]]])
    const [proven, hollow, hidden] = [entry('credentials', 'Proven', { certificateImage: 6 }, { id: 8 }), entry('credentials', 'Hollow', { verificationUrl: '' }, { id: 9 }), entry('credentials', 'Hidden', { visibility: 'private' }, { id: 10 })]
    const items = shelves([asset(5, 'portrait'), asset(6, 'certificate'), asset(7, 'left over')], uses, (key) => key, [proven, hollow, hidden])
    expect(items.map(({ title, shelf, missing }) => [title, shelf, missing])).toEqual([['portrait', 'pages', false], ['certificate', 'certificates', false], ['left over', 'unused', false], ['Hollow', 'certificates', true]])
    expect(items[0]).toMatchObject({ facts: ['portrait.webp', '51 KB', 'Public'], usedBy: [{ title: 'global:home', href: '/admin/globals/home' }] })
    expect(items[1].usedBy).toEqual([{ title: 'credentials:8', href: '/admin/collections/credentials/8' }])
  })
})

describe('the search of the Control Room', () => {
  const record = (collection: IndexRecord['collection'], id: number, title: string, extra: Partial<IndexRecord> = {}): IndexRecord => ({ collection, id, title, under: null, state: 'published', visible: true, kept: false, updatedAt: '', page: null, ...extra })
  const index: ControlIndex = {
    records: [record('projects', 2, 'AXIIS'), record('rooms', 7, 'What it remembers', { under: 'AXIIS' }), record('projects', 9, 'Secret draft', { state: 'draft', visible: false }), record('projects', 10, 'Kept', { state: 'draft', visible: false, kept: true })],
    globals: [{ global: 'contact', title: 'Contact page', state: 'published', updatedAt: null }],
    settings: [{ label: 'Show the WhatsApp button', global: 'contact' }],
    unread: 0,
  }
  const items = buildItems(index)
  const first = (query: string) => find(items, query)[0]?.items[0]

  it('finds records, drafts included, by their names and by what they belong to', () => {
    expect(first('axiis')?.href).toBe('/admin/collections/projects/2')
    expect(first('secret')?.record?.state).toBe('draft')
    expect(find(items, 'axiis').flatMap(({ items: own }) => own).map(({ title }) => title)).toContain('What it remembers')
  })

  it('finds a setting by the word on it, a place, and an action', () => {
    expect(first('whatsapp')?.href).toBe('/admin/globals/contact')
    expect(first('publishing')?.href).toBe('/admin/publishing')
    expect(first('new certificate')?.href).toBe('/admin/collections/credentials/create')
  })

  it('forgives one wrong letter, accents and capitals, and nothing more', () => {
    expect(first('SECRAT')?.title).toBe('Secret draft')
    expect(first('sécret')?.title).toBe('Secret draft')
    expect(find(items, 'zzzzzz')).toEqual([])
  })

  it('counts what waits, and not what he keeps', () => {
    expect(waitingIn(index)).toBe(1)
  })
})
