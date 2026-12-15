import { getPayload } from 'payload'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { getCredentialBySlug, listCredentialsGrouped } from '@/server/public-data/credentials'

vi.mock('@payload-config', () => ({ default: {} }))
vi.mock('payload', () => ({ getPayload: vi.fn() }))

const find = vi.fn()
const eligible = { _status: 'published', visibility: 'public' }
const program = { ...eligible, id: 1, slug: 'programme', title: 'Programme', kind: 'program', exhibit: true, publishCredentialId: true }
const course = { ...eligible, id: 2, title: 'Course', kind: 'course', parent: program, publishCredentialId: false }
const standalone = { ...eligible, id: 3, title: 'Standalone', kind: 'standalone', publishCredentialId: true }

beforeEach(() => {
  find.mockReset()
  vi.mocked(getPayload).mockResolvedValue({ find } as unknown as Awaited<ReturnType<typeof getPayload>>)
})

describe('public credential ID projection', () => {
  it('looks up IDs only for public archive records that opted in', async () => {
    find.mockResolvedValueOnce({ docs: [program, course, standalone] }).mockResolvedValueOnce({
      docs: [
        { ...program, credentialId: 'PROGRAM-PUBLIC-ID' },
        { ...standalone, publishCredentialId: false, credentialId: 'REVOCATION-MARKER' },
      ],
    })
    const result = await listCredentialsGrouped()

    expect(find).toHaveBeenCalledTimes(2)
    expect(find.mock.calls[0]?.[0].select).not.toHaveProperty('credentialId')
    expect(find).toHaveBeenNthCalledWith(2, expect.objectContaining({
      collection: 'credentials',
      draft: false,
      overrideAccess: false,
      where: { id: { in: [1, 3] }, publishCredentialId: { equals: true } },
      select: expect.objectContaining({ credentialId: true }),
    }))
    expect(find.mock.calls[1]?.[0]).not.toHaveProperty('user')
    expect(result.programs[0]).toMatchObject({ credentialId: 'PROGRAM-PUBLIC-ID', courses: [{ credentialId: null }] })
    expect(result.standalone[0]?.credentialId).toBeNull()
  })

  it('uses the same restricted ID query for an exhibit and its courses', async () => {
    find.mockResolvedValueOnce({ docs: [program] }).mockResolvedValueOnce({ docs: [course] }).mockResolvedValueOnce({
      docs: [{ ...program, credentialId: 'PROGRAM-PUBLIC-ID' }],
    })
    const result = await getCredentialBySlug(program.slug)

    expect(find).toHaveBeenCalledTimes(3)
    expect(find.mock.calls[0]?.[0].select).not.toHaveProperty('credentialId')
    expect(find.mock.calls[1]?.[0].select).not.toHaveProperty('credentialId')
    expect(find.mock.calls[2]?.[0].where).toEqual({ id: { in: [1] }, publishCredentialId: { equals: true } })
    expect(result).toMatchObject({ credentialId: 'PROGRAM-PUBLIC-ID', courses: [{ credentialId: null }] })
  })

  it('makes no ID query when nothing opted in', async () => {
    find.mockResolvedValueOnce({ docs: [{ ...course, parent: null }] })
    const result = await listCredentialsGrouped()

    expect(find).toHaveBeenCalledTimes(1)
    expect(result.standalone[0]?.credentialId).toBeNull()
  })
})
