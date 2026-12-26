import { randomBytes } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import type { Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { askingForADraft, restoreGlobalAsDraft, restoreOf } from '@/server/restore'

import { quiet, startTestPayload, stopTestPayload } from './helpers'

// An earlier version comes back as a draft, and the published page stays
// (ADR-0030, found by the review S7-V).

let payload: Payload
let headers: Headers

const line = async (draft: boolean) => (await payload.findGlobal({ slug: 'contact', draft, overrideAccess: !draft ? false : true })).timezoneLabel ?? null

beforeAll(async () => {
  payload = await startTestPayload()
  const account = { email: 'restore@example.invalid', password: randomBytes(18).toString('base64url') }
  await payload.create({ collection: 'users', data: account })
  headers = new Headers({ Authorization: `JWT ${(await payload.login({ collection: 'users', data: account })).token}` })
  for (const timezoneLabel of ['The first', 'The second']) await payload.updateGlobal({ slug: 'contact', data: { timezoneLabel, _status: 'published' }, ...quiet })
  await payload.updateGlobal({ slug: 'contact', data: { timezoneLabel: 'Only a draft', _status: 'draft' }, draft: true, ...quiet })
})
afterAll(() => stopTestPayload(payload))

const versionThatSays = async (words: string) => {
  const { docs } = await payload.findGlobalVersions({ slug: 'contact', limit: 20 })
  return String(docs.find((version) => version.version.timezoneLabel === words)?.id)
}

describe('bringing an earlier version back', () => {
  it('recognises the request and nothing else', () => {
    expect(restoreOf('/api/projects/versions/12')).toEqual({ global: false, slug: 'projects', version: '12' })
    expect(restoreOf('/api/globals/site-settings/versions/7/')).toEqual({ global: true, slug: 'site-settings', version: '7' })
    for (const path of ['/api/projects/12', '/api/projects', '/api/globals/contact', '/api/projects/versions', '/admin/projects/versions/12']) expect(restoreOf(path)).toBeNull()
    expect(new URL(askingForADraft(new Request('http://x.test/api/projects/versions/12?draft=false', { method: 'POST' })).url).searchParams.get('draft')).toBe('true')
  })

  it('puts a published version of a page into a draft, and visitors keep the page', async () => {
    const answer = await restoreGlobalAsDraft(payload, headers, { global: true, slug: 'contact', version: await versionThatSays('The first') })
    expect(answer.status).toBe(200)
    expect(await line(true)).toBe('The first')
    expect(await line(false)).toBe('The second')
  })

  it('does the same with an old draft, which used to empty the page', async () => {
    expect((await restoreGlobalAsDraft(payload, headers, { global: true, slug: 'contact', version: await versionThatSays('Only a draft') })).status).toBe(200)
    expect(await line(true)).toBe('Only a draft')
    expect(await line(false)).toBe('The second')
  })

  it('is for the owner, and for pages that exist', async () => {
    const version = await versionThatSays('The first')
    expect((await restoreGlobalAsDraft(payload, new Headers(), { global: true, slug: 'contact', version })).status).toBe(403)
    expect((await restoreGlobalAsDraft(payload, headers, { global: true, slug: 'nothing', version })).status).toBe(404)
    expect((await restoreGlobalAsDraft(payload, headers, { global: true, slug: 'contact', version: '999999' })).status).toBe(404)
  })

  it('is still built into the route Payload generates', () => {
    expect(readFileSync(resolve(import.meta.dirname, '../../src/app/(payload)/api/[...slug]/route.ts'), 'utf8')).toContain('restoreOf(')
  })
})
