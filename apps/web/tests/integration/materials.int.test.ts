import { createHash } from 'node:crypto'
import { rm, writeFile } from 'node:fs/promises'
import path from 'node:path'

import type { Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { FILES_STATIC_DIR } from '@/content/materials'
import { getCvMaterial, getProjectBySlug, readPublicDownload } from '@/server/public-data'

import { anonymousRest, quiet, startTestPayload, stopTestPayload } from './helpers'

// ADR-0024: a file leaves the house only while its material is public, the
// owner's switch is on, all three checks are ticked, and the bytes are the
// ones that were checked.

const LIVE = { _status: 'published', visibility: 'public' } as const
const CHECKED = { checkedPrivacy: true, checkedLicence: true, checkedPublication: true }
const stamp = `test-${process.pid}-${Date.now()}`
const names: string[] = []
let payload: Payload
let project: number

const addFile = async (name: string, words: string) => {
  const data = Buffer.from(words)
  const doc = await payload.create({ collection: 'files', data: { note: 'privatenote' }, file: { data, mimetype: 'text/plain', name: `${stamp}-${name}`, size: data.length }, ...quiet })
  names.push(String(doc.filename))
  return doc
}
const material = async (slug: string, data: Record<string, unknown>) =>
  payload.create({ collection: 'materials', data: { ...LIVE, title: slug, slug, kind: 'notebook', project, ...data } as never, ...quiet })
const change = (id: number, data: Record<string, unknown>) => payload.update({ collection: 'materials', id, data: data as never, ...quiet })

beforeAll(async () => {
  payload = await startTestPayload()
  project = Number((await payload.create({ collection: 'projects', data: { ...LIVE, title: 'Open', slug: 'open', gallery: 'collection', tier: 'standard', verification: 'unverified' } as never, ...quiet })).id)
})

afterAll(async () => {
  await stopTestPayload(payload)
  await Promise.all(names.map((name) => rm(path.resolve(FILES_STATIC_DIR, name), { force: true })))
})

describe('a material and its file (ADR-0024)', () => {
  it('is sent only while it is public, offered and checked', async () => {
    const file = await addFile('method.md', 'A method.')
    const { id } = await material('method', { file: file.id, ...CHECKED, offerDownload: true })
    const sent = await readPublicDownload('method')
    expect(sent).toMatchObject({ contentType: 'text/markdown; charset=utf-8', filename: file.filename })
    expect(Buffer.from(sent!.body).toString()).toBe('A method.')

    for (const [off, on] of [[{ offerDownload: false }, { offerDownload: true }], [{ visibility: 'private' }, { visibility: 'public' }], [{ _status: 'draft' }, { _status: 'published' }]]) {
      await change(id, off)
      expect(await readPublicDownload('method'), JSON.stringify(off)).toBeNull()
      await change(id, on)
      expect(await readPublicDownload('method'), JSON.stringify(on)).not.toBeNull()
    }
    // A check taken back takes the switch with it.
    expect(await change(id, { checkedLicence: false, offerDownload: false })).toMatchObject({ offerDownload: false, checkedSha256: null })
    expect(await readPublicDownload('method')).toBeNull()
  })

  it('cannot be offered without a file or without all three checks', async () => {
    const file = await addFile('early.md', 'Too early.')
    await expect(material('no-file', { ...CHECKED, offerDownload: true })).rejects.toThrow()
    await expect(material('no-checks', { file: file.id, checkedPrivacy: true, offerDownload: true })).rejects.toThrow()
  })

  it('starts again when the file changes', async () => {
    const [first, second] = [await addFile('one.md', 'One.'), await addFile('two.md', 'Two.')]
    const { id } = await material('changing', { file: first.id, ...CHECKED, offerDownload: true })
    expect(await change(id, { file: second.id })).toMatchObject({ offerDownload: false, checkedPrivacy: false, checkedLicence: false, checkedPublication: false, checkedSha256: null })
    expect(await readPublicDownload('changing')).toBeNull()
    expect(await change(id, { ...CHECKED, offerDownload: true })).toMatchObject({ offerDownload: true, checkedSha256: second.sha256 })
    expect(Buffer.from((await readPublicDownload('changing'))!.body).toString()).toBe('Two.')
  })

  it('is not sent when the bytes on the disk are not the ones that were checked, and is never swapped', async () => {
    const file = await addFile('swapped.md', 'Checked words.')
    await material('swapped', { file: file.id, ...CHECKED, offerDownload: true })
    expect(file.sha256).toBe(createHash('sha256').update('Checked words.').digest('hex'))
    await writeFile(path.resolve(FILES_STATIC_DIR, String(file.filename)), 'Other words.')
    expect(await readPublicDownload('swapped')).toBeNull()
    const data = Buffer.from('Third words.')
    await expect(payload.update({ collection: 'files', id: file.id, data: {}, file: { data, mimetype: 'text/plain', name: 'third.md', size: data.length }, ...quiet })).rejects.toThrow('never replaced')
  })

  it('refuses kinds of file the site does not hand out, and gives nobody the file record', async () => {
    const data = Buffer.from('<script>1</script>')
    for (const [name, mimetype] of [['page.html', 'text/html'], ['table.csv', 'text/csv']]) await expect(payload.create({ collection: 'files', data: {}, file: { data, mimetype, name, size: data.length }, ...quiet })).rejects.toThrow()
    expect((await anonymousRest('/files')).status).toBe(403)
    expect(JSON.stringify((await anonymousRest('/materials?depth=2')).body)).not.toContain('privatenote')
    for (const slug of ['../method', 'nothing-here', 'METHOD', '']) expect(await readPublicDownload(slug)).toBeNull()
  })

  it('is presented on the page of its project, with a download only when there is one', async () => {
    const file = await addFile('shown.md', 'Shown.')
    const shown = await material('shown', { file: file.id, version: 'Edition 0.1', versionDate: '2025-03-01T00:00:00.000Z', limits: [{ limit: 'Not data.' }], ...CHECKED, offerDownload: true })
    const described = await material('described', { file: file.id })
    const secret = await material('secret', { file: file.id, visibility: 'private' })
    await payload.update({ collection: 'projects', id: project, data: { blocks: [shown, described, secret].map(({ id }) => ({ blockType: 'material', material: id })) } as never, ...quiet })
    const blocks = (await getProjectBySlug('open'))?.blocks ?? []
    expect(blocks).toMatchObject([
      { type: 'material', material: { slug: 'shown', version: 'Edition 0.1', date: '2025-03', limits: ['Not data.'], download: { url: '/downloads/shown', type: 'Markdown', bytes: 6, sha256: file.sha256 } } },
      { type: 'material', material: { slug: 'described', download: null } },
    ])
    expect(blocks).toHaveLength(2)
  })

  it('gives the CV page a file only when the owner offers one', async () => {
    const file = await addFile('cv.txt', 'A CV.')
    const { id } = await material('cv-file', { kind: 'cv', file: file.id, ...CHECKED })
    expect(await getCvMaterial()).toBeNull()
    await change(id, { offerDownload: true })
    expect((await getCvMaterial())?.download?.url).toBe('/downloads/cv-file')
  })
})
