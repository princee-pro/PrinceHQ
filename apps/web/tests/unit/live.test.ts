import { describe, expect, it } from 'vitest'

import { isSignal, signalHeaders, signalSecret } from '@/live/signal'
import { speaksToLive } from '@/live/tell'
import { liveSetup, liveViews, type Table } from '@/live/views'

// The live site sees what a page may show, and learns when it changes (ADR-0033).

const table = (name: string, columns: string[], parent: Table['parent'] = null): Table => ({ name, columns: ['id', ...columns], parent })
const PROJECTS = table('projects', ['title', 'visibility', '_status', 'internal_notes', 'start_date'])

describe('views', () => {
  const sql = (tables: Table[], name: string) => liveViews(tables).find((view) => view.name === name)?.sql
  it('holds published, public records, without the columns that are the owner’s', () => {
    const view = sql([PROJECTS], 'projects') ?? ''
    expect(view).toContain(`WHERE c.visibility = 'public' AND c._status = 'published'`)
    expect(view).toContain('CASE WHEN false THEN c."internal_notes" END AS "internal_notes"')
    expect(view).toContain('CASE WHEN false THEN c."start_date" END AS "start_date"')
    expect(view).toContain('c."title"')
  })
  it('shows a contact channel only while its switch is on', () => {
    expect(sql([table('contact', ['public_email', 'show_email', '_status'])], 'contact')).toContain('CASE WHEN c.show_email THEN c."public_email" END AS "public_email"')
  })
  it('lets the rows of a record follow the record, and builds each view after the one it stands on', () => {
    const views = liveViews([table('a_projects_rows', ['text'], { table: 'projects', column: '_parent_id' }), PROJECTS])
    expect(views.map(({ name }) => name)).toEqual(['projects', 'a_projects_rows'])
    expect(views[1].sql).toContain('EXISTS (SELECT 1 FROM "live"."projects" p WHERE p.id = c."_parent_id")')
  })
  it('has nothing of logins, sessions, versions, and what belongs to them', () => {
    const tables = [table('users', ['email']), table('chronicle', ['said']), table('operations', ['says']), table('users_sessions', ['x'], { table: 'users', column: '_parent_id' }), table('payload_preferences', ['value']), table('_projects_v', ['version_title']), table('_projects_v_rels', ['x'], { table: '_projects_v', column: 'parent_id' })]
    expect(liveViews(tables)).toEqual([])
  })
  it('gives a course a rule of its own, not the one of its programme', () => {
    expect(sql([table('credentials', ['parent_id', 'visibility', '_status'], { table: 'credentials', column: 'parent_id' })], 'credentials')).toContain(`c.visibility = 'public'`)
  })
  it('stops at a table nobody has decided about, and at a name that is none', () => {
    expect(() => liveViews([table('new_kind', ['text'])])).toThrow('has no rule for the live site')
    expect(() => liveViews([table('projects"; DROP TABLE x', ['visibility', '_status'])])).toThrow('Not a name')
  })
  it('gives the login no right on any table', () => {
    const granted = liveSetup([PROJECTS, table('inquiries', ['name', 'created_at'])]).filter((statement) => statement.startsWith('GRANT'))
    expect(granted.filter((statement) => /ON (?:ALL TABLES IN SCHEMA )?"public"/.test(statement) && !statement.includes('USAGE'))).toEqual([])
  })
})

describe('the signal', () => {
  const secret = 'synthetic-secret-synthetic-secret'
  const now = Date.parse('2026-12-26T10:00:00Z')
  const sent = (at = now, by = secret) => new Headers(signalHeaders(by, at))
  it('is believed only with the right proof, and only for a few minutes', () => {
    expect(isSignal(secret, sent(), now)).toBe(true)
    expect(isSignal(secret, sent(), now + 6 * 60_000)).toBe(false)
    expect(isSignal(secret, sent(now + 6 * 60_000), now)).toBe(false)
    expect(isSignal(secret, sent(now, 'another-secret-another-secret-xx'), now)).toBe(false)
    expect(isSignal(null, sent(), now)).toBe(false)
    for (const value of ['', 'x', `${now}.`, `${now}.zz`, `${now + 1}.${signalHeaders(secret, now)['x-phq-signal'].split('.')[1]}`]) expect(isSignal(secret, new Headers({ 'x-phq-signal': value }), now)).toBe(false)
  })
  it('needs a long secret, an address, and never goes out from the live site itself', () => {
    expect(signalSecret({ LIVE_SECRET: 'short' })).toBeNull()
    const settings = { LIVE_SECRET: secret, SITE_URL: 'https://example.com' }
    expect(speaksToLive(settings)).toBe(true)
    for (const less of [{ ...settings, LIVE_SITE: '1' }, { LIVE_SECRET: secret }, { SITE_URL: 'https://example.com' }]) expect(speaksToLive(less)).toBe(false)
  })
})
