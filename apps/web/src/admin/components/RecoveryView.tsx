import Link from 'next/link'
import type { AdminViewServerProps } from 'payload'

import { listBackups } from '@/admin/backups'
import { formatMoment } from '@/admin/content'

import { ownerOf, Shell } from './Shell'

const PATH = '/admin/recovery'
const size = (bytes: number) => (bytes < 1_000_000 ? `${Math.max(1, Math.round(bytes / 1000))} KB` : `${(bytes / 1_000_000).toFixed(1)} MB`)

export async function RecoveryView(view: AdminViewServerProps) {
  ownerOf(view, PATH)
  const backups = await listBackups()
  return (
    <Shell view={view} steps={[{ label: 'System', url: '/admin/studio/system' }, { label: 'Copies and recovery' }]} title="Copies and recovery" lede="Three ways back, from one text to everything.">
      <section className="phq-section" aria-labelledby="phq-versions">
        <h2 id="phq-versions">One record or page</h2>
        <p>
          Every publication and every saved draft keeps the version before it. Open the record, choose Versions, pick a date, and compare it with today. “Bring this version back” puts it there as a draft, so you see it before visitors do.{' '}
          <Link className="phq-link" href="/admin/publishing#phq-lately" prefetch={false}>
            Find a record you published lately
          </Link>
        </p>
      </section>
      <section className="phq-section" aria-labelledby="phq-copy">
        <h2 id="phq-copy">A copy of everything you wrote</h2>
        <p>One file with every record, page and draft, readable without PrinceHQ. It holds your private notes: keep it where only you can open it. Your account, the pictures and the files themselves are not in it.</p>
        <p className="phq-choices">
          <a className="phq-button" href="/api/control/copy" download>
            Take a copy
          </a>
          <a className="phq-button phq-button--quiet" href="/api/control/copy?messages=1" download>
            Take a copy with the messages people sent you
          </a>
        </p>
      </section>
      <section className="phq-section" aria-labelledby="phq-backups">
        <h2 id="phq-backups">Copies on this machine</h2>
        {backups === null ? (
          <p>No folder for copies is set here. On your laptop, the script that opens the site sets it.</p>
        ) : backups.length === 0 ? (
          <p>The folder for copies is empty. Every update script puts a copy there before it changes anything.</p>
        ) : (
          <>
            <p>Every update script saves everything here before it changes anything. Going back to one of them replaces everything you wrote since, so it is a step of its own with a script, into a new database, and never one click here. It was tried from beginning to end on 26 December 2026.</p>
            <ul className="phq-rows">
              {backups.slice(0, 20).map((backup) => (
                <li key={backup.name}>
                  <span className="phq-rows__main">{backup.name}</span>
                  <span className="phq-rows__type">
                    {backup.whole ? 'Everything' : 'Texts only'}, {size(backup.bytes)}
                  </span>
                  <span className="phq-rows__when">{formatMoment(backup.at)}</span>
                </li>
              ))}
            </ul>
            {backups.length > 20 ? <p className="phq-quiet">And {backups.length - 20} older ones.</p> : null}
          </>
        )}
      </section>
    </Shell>
  )
}
