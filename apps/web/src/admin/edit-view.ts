import type { CustomComponent, Field } from 'payload'

import type { PreviewCollection, PreviewGlobal } from '@/content/preview'

// What every edit view shares (ADR-0026): "Preview" and "View on site" in the
// bar, and the panel about the record in the column beside the form.

type Holder = { collection: PreviewCollection } | { global: PreviewGlobal }

export const editControls = (holder: Holder): CustomComponent[] => [
  'global' in holder
    ? { path: '/admin/components/ViewOnSite#PreviewGlobalControl', serverProps: { global: holder.global } }
    : { path: '/admin/components/ViewOnSite#ViewOnSite', serverProps: { collection: holder.collection } },
]

/** A field that stores nothing: the panel itself. First in the sidebar. */
export const deskField: Field = { name: 'desk', type: 'ui', admin: { position: 'sidebar', disableListColumn: true, components: { Field: '/admin/components/Desk#Desk' } } }
