// The Control Room's navigation groups (P2-03 section 1.2). Payload orders
// groups by the first collection or global in each, so collections come
// first; src/app/(payload)/custom.scss puts the groups in this order.
// S1 (ADR-0015): the site-wide globals' group is labelled "Site"; the key
// stays `museum` so the globals that use it need no change.
export const ADMIN_GROUP = {
  museum: 'Site',
  exhibits: 'Exhibits',
  record: 'Record',
  correspondence: 'Correspondence',
  archive: 'Archive',
  system: 'System',
} as const
