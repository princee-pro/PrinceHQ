import { getPayload } from 'payload'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'

import CorrespondencePage from '@/app/(frontend)/correspondence/page'

vi.mock('@payload-config', () => ({ default: {} }))
vi.mock('payload', () => ({ getPayload: vi.fn() }))
vi.mock('@/server/correspondence/actions', () => ({ sendInquiry: vi.fn() }))
vi.mock('@/server/public-data', () => ({
  getContactPublic: async () => ({ openTo: [], bookingUrl: null, bookingLabel: null, timezoneLabel: null }),
  getProfiles: async () => [],
  getWings: async () => ({ correspondence: { label: null, intro: null } }),
}))

describe('Correspondence GET channel availability', () => {
  it('renders both POST controls without opening the privileged reader', async () => {
    const html = renderToStaticMarkup(await CorrespondencePage({ searchParams: Promise.resolve({}) }))
    const forms = html.match(/<form\b[^>]*>/g) ?? []
    expect(forms.find((form) => form.includes('action="/correspondence/email"'))).toContain('method="post"')
    expect(forms.find((form) => form.includes('action="/correspondence/whatsapp"'))).toContain('method="post"')
    expect(getPayload).not.toHaveBeenCalled()
  })
})
