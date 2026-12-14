import type { ComponentType } from 'react'

// Stand-in for the P2-02 exhibits module (src/exhibits/index.ts), used only
// while that module does not exist. "@exhibits-entry" (next.config.ts,
// vitest.config.mts) resolves to src/exhibits/index.ts when it is present at
// build time, and to this file otherwise. Same contract (exhibits-entry.d.ts):
// getExhibit(key) and EXHIBIT_KEYS.

export const EXHIBIT_KEYS: readonly string[] = []

export function getExhibit(key: string): ComponentType<{ headingLevel?: 2 | 3 }> | null {
  void key
  return null
}
