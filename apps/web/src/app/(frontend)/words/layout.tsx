import type { ReactNode } from 'react'

import { Frame } from '../_components/frame'

// The Studio frame for /words (S6-C).
export default function Layout({ children }: { children: ReactNode }) {
  return (
    <Frame section="words" bleed>
      {children}
    </Frame>
  )
}
