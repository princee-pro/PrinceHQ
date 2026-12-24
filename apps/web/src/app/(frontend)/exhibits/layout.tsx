import type { ReactNode } from 'react'

import { Frame } from '../_components/frame'

// The Studio frame for /exhibits (S6-C).
export default function Layout({ children }: { children: ReactNode }) {
  return (
    <Frame section="exhibits" bleed>
      {children}
    </Frame>
  )
}
