import { GALLERIES, type Option, PROJECT_CATEGORIES, PROJECT_NATURES, SKILL_GROUPS } from '@/content/options'

// What can be changed in many records at once (ADR-0044). Its own file, because
// the browser reads it too. Nothing here can publish a record or show one to
// visitors: there is no such change.

type On = Partial<Record<string, string>>
type Base = { key: string; label: string; /** The field in each kind of record that has it. */ on: On }
export type ManyField =
  | (Base & { kind: 'refs'; to: 'skills' })
  | (Base & { kind: 'options'; options: Option[] })
  | (Base & { kind: 'ref'; to: 'credentials' | 'organizations' })
  | (Base & { kind: 'option'; options: Option[] })
  | (Base & { kind: 'words' })
  | (Base & { kind: 'order' })
  | (Base & { kind: 'private' })
  | (Base & { kind: 'text' })

export const ALL = ['projects', 'rooms', 'pages', 'tours', 'materials', 'notes', 'publications', 'education', 'experience', 'credentials', 'organizations', 'skills', 'decision-records'] as const
const on = (field: string, collections: readonly string[]): On => Object.fromEntries(collections.map((name) => [name, field]))

export const MANY_FIELDS: readonly ManyField[] = [
  { key: 'skills', label: 'Skills', kind: 'refs', to: 'skills', on: { projects: 'skills', credentials: 'skills', experience: 'stack' } },
  { key: 'stack', label: 'Tools a project is made with', kind: 'refs', to: 'skills', on: { projects: 'stack' } },
  { key: 'groups', label: 'Groups of a skill', kind: 'options', options: SKILL_GROUPS, on: { skills: 'groups' } },
  { key: 'parent', label: 'The programme a course belongs to', kind: 'ref', to: 'credentials', on: { credentials: 'parent' } },
  { key: 'issuer', label: 'Who gave a certificate', kind: 'ref', to: 'organizations', on: { credentials: 'issuer' } },
  { key: 'gallery', label: 'Where a project stands', kind: 'option', options: GALLERIES, on: { projects: 'gallery' } },
  { key: 'category', label: 'The part of the library', kind: 'option', options: PROJECT_CATEGORIES, on: { projects: 'category' } },
  { key: 'nature', label: 'The kind of work', kind: 'option', options: PROJECT_NATURES, on: { projects: 'nature' } },
  { key: 'searchTerms', label: 'Words that find them', kind: 'words', on: on('searchTerms', ALL) },
  { key: 'order', label: 'Their order', kind: 'order', on: on('order', ['projects', 'rooms', 'pages', 'tours', 'education', 'experience', 'skills']) },
  { key: 'text', label: 'A word in their texts', kind: 'text', on: on('', ALL) },
  { key: 'visibility', label: 'Keep them from visitors', kind: 'private', on: on('visibility', ALL) },
]

export type ManyChange =
  | { field: string; way: 'add' | 'remove'; values: (number | string)[] }
  | { field: string; way: 'set'; value: number | string | null }
  | { field: string; way: 'add' | 'remove'; words: string }
  | { field: string; way: 'number'; from: number; step: number }
  | { field: string; way: 'replace'; find: string; put: string }
  | { field: string; way: 'private' }

/** A list he keeps: a filter that is read again every time, or the records he chose. */
export type SavedView = { id: string; name: string; workspace: string; query: string; kind: string | null; state: string; order: string; keys: string[] | null }
