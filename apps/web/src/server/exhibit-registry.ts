import 'server-only'

import type { ComponentType } from 'react'

import { EXHIBIT_KEYS, type ExhibitProps, getExhibit } from '@exhibits-entry'

// The registry of exhibit components (P2-01 section 3, "interfaceStudy").
//
// "@exhibits-entry" is a build-time switch: it is the P2-02 module
// src/exhibits/index.ts when that file exists, and
// src/server/exhibits-fallback.ts otherwise (turbopack.resolveAlias in
// next.config.ts, and the same alias in vitest.config.mts). TypeScript sees
// the shared contract in exhibits-entry.d.ts. So an interfaceStudy block
// renders the real exhibit once P2-02 is merged, and a labelled placeholder
// plate before that, with no code change here.

const KEY_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

export function resolveExhibit(key: string): ComponentType<ExhibitProps> | null {
  if (!KEY_PATTERN.test(key)) return null
  try {
    return getExhibit(key) ?? null
  } catch {
    // A broken exhibit must not take its page down: show the placeholder.
    return null
  }
}

/** The keys the installed exhibits module offers (empty before P2-02). */
export function installedExhibitKeys(): readonly string[] {
  return EXHIBIT_KEYS
}
