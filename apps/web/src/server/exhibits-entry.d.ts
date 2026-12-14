// The contract of "@exhibits-entry" (P2-01 section 3; P2-02 task): the
// module that next.config.ts and vitest.config.mts resolve to
// src/exhibits/index.ts when P2-02's exhibits exist, and to
// src/server/exhibits-fallback.ts otherwise. Declared here because a
// tsconfig path cannot fall back from one file to another.
declare module '@exhibits-entry' {
  import type { ComponentType } from 'react'

  /** The heading level of the exhibit's title (P2-03 section 5): 2 on its own, 3 inside an interfaceStudy block. */
  export type ExhibitProps = { headingLevel?: 2 | 3 }
  /** The keys of the installed exhibits, for interfaceStudy blocks. */
  export const EXHIBIT_KEYS: readonly string[]
  /** The exhibit component for a key, or null when there is none. */
  export function getExhibit(key: string): ComponentType<ExhibitProps> | null
}
