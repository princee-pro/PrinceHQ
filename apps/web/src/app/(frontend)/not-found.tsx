import Link from 'next/link'

import ui from '@/components/strata/ui.module.css'

import { PageFrame } from './_components/frame'
import head from './_components/wing-header.module.css'

// A page that is not on display (an unknown or unpublished slug) still sits in
// the museum's frame (P2-04 section 2). The response stays a 404.
export default function NotFound() {
  return (
    <PageFrame wing="atrium">
      <div className={`${ui.wrap} ${ui.body} ${head.head}`}>
        <p className={ui.kicker}>Not on display</p>
        <h1 className={ui.h1}>
          Nothing <em>here.</em>
        </h1>
        <p className={ui.lede}>This room is closed, or it was never opened.</p>
        <p className={ui.buttons}>
          <Link className={ui.button} href="/">
            Back to the Atrium
          </Link>
        </p>
      </div>
    </PageFrame>
  )
}
