import type { ReactNode } from 'react'

import { Frame } from '../_components/frame'

// The Studio frame for /record and the pages below it (S1 section 2).
export default function Layout({ children }: { children: ReactNode }) {
  return (
    <Frame section="record" path="/record" bleed>
      {children}
    </Frame>
  )
}
