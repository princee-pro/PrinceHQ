// The Control Room's navigation groups (P2-03 section 1.2). Payload orders
// groups by the first collection or global in each, so collections come
// first; src/app/(payload)/custom.scss puts the groups in this order.
export const ADMIN_GROUP = {
  museum: 'Museum',
  exhibits: 'Exhibits',
  record: 'Record',
  correspondence: 'Correspondence',
  archive: 'Archive',
  system: 'System',
} as const
