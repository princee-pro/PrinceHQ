import type { ReactNode } from 'react'

import { Frame } from '../_components/frame'

// The Studio frame for /collections and the pages below it (S1 section 2).
export default function Layout({ children }: { children: ReactNode }) {
  return (
    <Frame section="work" path="/collections">
      {children}
    </Frame>
  )
}
