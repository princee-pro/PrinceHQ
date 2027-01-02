import type { ReactNode } from 'react'

import { kit } from '@/components/kit'

/** Text for assistive technology only. */
export function VisuallyHidden({ children }: { children: ReactNode }) {
  return <span className={kit.srOnly}>{children}</span>
}
