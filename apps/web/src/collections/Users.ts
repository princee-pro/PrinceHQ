import type { CollectionConfig } from 'payload'

import { isLoggedIn } from '@/access'
import { ADMIN_GROUP } from '@/admin/groups'

// Owner only. No public read. No sign-up after the first user: the admin's
// first-user form uses Payload's registerFirstUser operation, which refuses
// once any user exists, and every other create is denied.
export const Users: CollectionConfig = {
  slug: 'users',
  labels: { singular: 'Account', plural: 'Account' },
  admin: {
    group: ADMIN_GROUP.system,
    description: "The owner's admin account. Never public.",
    useAsTitle: 'email',
  },
  auth: {
    tokenExpiration: 2 * 60 * 60, // seconds: short sessions (security baseline §3)
    maxLoginAttempts: 5,
    lockTime: 15 * 60 * 1000, // milliseconds
  },
  access: {
    read: isLoggedIn,
    create: () => false,
    update: isLoggedIn,
    delete: isLoggedIn,
  },
  fields: [],
}
