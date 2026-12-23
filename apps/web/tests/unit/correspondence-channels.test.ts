import { getPayload } from 'payload'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'

import CorrespondencePage from '@/app/(frontend)/correspondence/page'

vi.mock('@payload-config', () => ({ default: {} }))
vi.mock('payload', () => ({ getPayload: vi.fn() }))
vi.mock('@/server/correspondence/actions', () => ({ sendInquiry: vi.fn() }))
const channels = vi.hoisted(() => ({ email: true, whatsapp: true }))
vi.mock('@/server/public-data', () => ({
  getContactPublic: async () => ({ channels, openTo: [], bookingUrl: null, bookingLabel: null, timezoneLabel: null }),
  getProfiles: async () => [],
  getWings: async () => ({ correspondence: { label: null, intro: null } }),
}))

describe('Correspondence GET channel availability', () => {
  it('renders the POST controls the owner turned on, without opening the privileged reader', async () => {
    const html = renderToStaticMarkup(await CorrespondencePage({ searchParams: Promise.resolve({}) }))
    const forms = html.match(/<form\b[^>]*>/g) ?? []
    expect(forms.find((form) => form.includes('action="/correspondence/email"'))).toContain('method="post"')
    expect(forms.find((form) => form.includes('action="/correspondence/whatsapp"'))).toContain('method="post"')
    expect(getPayload).not.toHaveBeenCalled()
  })

  it('offers neither channel while the owner has them off (ADR-0018 decision 8)', async () => {
    Object.assign(channels, { email: false, whatsapp: false })
    const html = renderToStaticMarkup(await CorrespondencePage({ searchParams: Promise.resolve({}) }))
    expect(html).not.toMatch(/correspondence\/(email|whatsapp)/)
    expect(getPayload).not.toHaveBeenCalled()
  })
})
