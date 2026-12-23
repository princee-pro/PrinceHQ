import type { ReactNode } from 'react'

import { Frame } from '../_components/frame'

// Every project: the index and a page each (ADR-0019).
export default function Layout({ children }: { children: ReactNode }) {
  return (
    <Frame section="projects" path="/projects" bleed>
      {children}
    </Frame>
  )
}
