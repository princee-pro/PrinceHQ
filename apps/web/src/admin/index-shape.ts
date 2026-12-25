import type { AdminCollection } from './workspaces'

// What the Control Room's search and navigation know about the content: names
// and states, never texts. Shared by the route that writes it and the browser
// that reads it (ADR-0025).

export type IndexState = 'published' | 'changed' | 'draft'
export type IndexRecord = {
  collection: AdminCollection
  id: number
  title: string
  /** What it belongs to, or the file name of a picture. */
  under: string | null
  state: IndexState | null
  visible: boolean
  /** He keeps it private: a draft of it waits for nobody. */
  kept: boolean
  updatedAt: string
  /** Its public address, while visitors can open it. */
  page: string | null
}
export type IndexGlobal = { global: string; title: string; state: IndexState; updatedAt: string | null }
/** A setting by its label, and the page it is on. */
export type IndexSetting = { label: string; global: string }
export type ControlIndex = { records: IndexRecord[]; globals: IndexGlobal[]; settings: IndexSetting[]; unread: number }

export const editUrl = (record: Pick<IndexRecord, 'collection' | 'id'>) => `/admin/collections/${record.collection}/${record.id}`
export const waitingIn = (index: ControlIndex): number => index.records.filter(({ state, kept }) => !kept && (state === 'changed' || state === 'draft')).length + index.globals.filter(({ state }) => state !== 'published').length
