import type { AdminViewServerProps } from 'payload'

import { ago } from '@/admin/content'
import { listOperations } from '@/admin/many-store'
import { plural } from '@/content/format'

import { ownerOf, Shell } from './Shell'
import { TakeBack } from './TakeBack'

/** What he changed in many records at once, and the way back (ADR-0044). */
export async function ManyView(view: AdminViewServerProps) {
  const user = ownerOf(view, '/admin/many')
  const operations = await listOperations(view.payload, user)
  return (
    <Shell
      view={view}
      steps={[{ label: 'Changes to many' }]}
      title="Changes to many"
      lede="Every change you made to several records at once. Taking one back returns what the records said before, as drafts, and leaves alone what you changed since. To make one, choose records in the lists of Work, Record or Site."
    >
      {operations.length === 0 ? <p className="phq-quiet phq-section">You have not changed several records at once yet.</p> : null}
      <ul className="phq-rows phq-section">
        {operations.map((operation) => (
          <li key={operation.id}>
            <div className="phq-rows__main">
              {operation.says}
              <details className="phq-operation">
                <summary>
                  {plural(operation.records.length, 'record')}, {ago(operation.at)}
                </summary>
                <p>{operation.records.map(({ title }) => title).join(', ')}</p>
              </details>
            </div>
            {operation.undoneAt ? <span className="phq-quiet">Taken back {ago(operation.undoneAt)}</span> : <TakeBack operation={operation.id} label={operation.says} />}
          </li>
        ))}
      </ul>
    </Shell>
  )
}
