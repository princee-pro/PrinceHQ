import { mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'

import { getPayload } from 'payload'
import { afterAll, describe, expect, it, vi } from 'vitest'

import { GET } from '@/app/(frontend)/media/[id]/[variant]/route'
import { readContainedFile } from '@/server/public-data/media'

// S1-V finding 2: the media route serves a file only when it lies inside the
// media folder on the real filesystem. Synthetic bytes in a temporary folder;
// Payload is mocked, so no database is needed.

const fixture = vi.hoisted(() => ({ root: '' }))

vi.mock('@payload-config', () => ({ default: {} }))
vi.mock('payload', () => ({ getPayload: vi.fn() }))
vi.mock('@/content/media', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/content/media')>()
  return {
    ...actual,
    get MEDIA_STATIC_DIR() {
      return fixture.root
    },
  }
})

const INSIDE = Buffer.from('synthetic image bytes, inside')
const SECRET = Buffer.from('OUTSIDE-SECRET-MARKER')

const base = mkdtempSync(path.join(tmpdir(), 'princehq-media-'))
fixture.root = path.join(base, 'media')
const outside = path.join(base, 'outside')
mkdirSync(fixture.root)
mkdirSync(outside)
writeFileSync(path.join(fixture.root, 'inside.png'), INSIDE)
writeFileSync(path.join(outside, 'secret.png'), SECRET)
mkdirSync(path.join(fixture.root, 'folder.png'))
// A directory link: a junction on Windows (no privilege needed), a symlink elsewhere.
symlinkSync(outside, path.join(fixture.root, 'escape-dir.png'), 'junction')
symlinkSync(fixture.root, path.join(base, 'root-link'), 'junction')

// File links need a privilege on Windows (SeCreateSymbolicLinkPrivilege, or
// Developer Mode). Without it, the file-link cases are skipped, and say so.
let fileLinks = true
try {
  symlinkSync(path.join(outside, 'secret.png'), path.join(fixture.root, 'escape.png'), 'file')
  symlinkSync(path.join(fixture.root, 'inside.png'), path.join(fixture.root, 'alias.png'), 'file')
} catch (error) {
  if (process.platform !== 'win32' || (error as NodeJS.ErrnoException).code !== 'EPERM') throw error
  fileLinks = false
}
const needsFileLinks = 'file symbolic links need a privilege on this Windows account'

afterAll(() => rmSync(base, { recursive: true, force: true }))

describe('readContainedFile', () => {
  it('reads a regular file inside the media folder', async () => {
    expect(Buffer.from((await readContainedFile('inside.png', fixture.root)) ?? [])).toEqual(INSIDE)
  })

  it('refuses names that leave the folder lexically', async () => {
    for (const name of ['../outside/secret.png', '..', '.', '', 'sub/inside.png', 'sub\\inside.png', 'inside.png\0']) {
      expect(await readContainedFile(name, fixture.root)).toBeNull()
    }
  })

  it('refuses a directory link inside the folder that points outside it', async () => {
    expect(await readContainedFile('escape-dir.png', fixture.root)).toBeNull()
  })

  it('refuses a directory and a missing file', async () => {
    expect(await readContainedFile('folder.png', fixture.root)).toBeNull()
    expect(await readContainedFile('missing.png', fixture.root)).toBeNull()
  })

  it('compares real paths: a folder reached through a link still serves its own files', async () => {
    expect(Buffer.from((await readContainedFile('inside.png', path.join(base, 'root-link'))) ?? [])).toEqual(INSIDE)
  })

  it.skipIf(!fileLinks)(`refuses a file link that points outside the folder (skipped when ${needsFileLinks})`, async () => {
    expect(await readContainedFile('escape.png', fixture.root)).toBeNull()
  })

  it.skipIf(!fileLinks)(`refuses a file link even when it points inside (skipped when ${needsFileLinks})`, async () => {
    expect(await readContainedFile('alias.png', fixture.root)).toBeNull()
  })
})

/** Payload as the route sees it: one public media item, referenced by the published, shown Home portrait. */
function serveRecord(filename: string) {
  const find = vi.fn(async ({ collection }: { collection: string }) =>
    collection === 'media'
      ? { docs: [{ id: 7, filename, mimeType: 'image/png', visibility: 'public', sizes: {} }] }
      : { docs: [] },
  )
  const findGlobal = vi.fn(async ({ slug }: { slug: string }) =>
    slug === 'home' ? { _status: 'published', showPortrait: true, portrait: 7 } : { _status: 'draft' },
  )
  vi.mocked(getPayload).mockResolvedValue({ find, findGlobal } as unknown as Awaited<ReturnType<typeof getPayload>>)
}

const request = (id: string, variant: string) =>
  GET(new Request(`http://localhost/media/${id}/${variant}`), { params: Promise.resolve({ id, variant }) })

async function expectNotFound(response: Response) {
  expect(response.status).toBe(404)
  expect(await response.text()).toBe('Not found')
  expect(response.headers.get('cache-control')).toBe('no-store')
  expect(response.headers.get('x-content-type-options')).toBe('nosniff')
}

describe('GET /media/[id]/[variant]: physical containment', () => {
  it('serves an eligible record whose file is a regular file inside the folder', async () => {
    serveRecord('inside.png')
    const response = await request('7', 'original')
    expect(response.status).toBe(200)
    expect(response.headers.get('content-type')).toBe('image/png')
    expect(Buffer.from(await response.arrayBuffer())).toEqual(INSIDE)
  })

  it('answers 404 when an eligible record names a directory link that points outside', async () => {
    serveRecord('escape-dir.png')
    await expectNotFound(await request('7', 'original'))
  })

  it.skipIf(!fileLinks)(`answers 404 when an eligible record names a file link to outside (skipped when ${needsFileLinks})`, async () => {
    serveRecord('escape.png')
    await expectNotFound(await request('7', 'original'))
  })
})
