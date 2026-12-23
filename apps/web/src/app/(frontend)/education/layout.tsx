import type { ReactNode } from 'react'

import { Frame } from '../_components/frame'

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <Frame section="education" path="/education" bleed>
      {children}
    </Frame>
  )
}
