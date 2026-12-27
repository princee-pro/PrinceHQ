import type { Change } from '@/admin/changes'

/** What changed, field by field, in two columns: under Publishing, and in what was public. */
export function Changes({ caption, heads, changes }: { caption: string; heads: [string, string]; changes: readonly Change[] }) {
  return (
    <table className="phq-changes">
      <caption className="phq-visually-hidden">{caption}</caption>
      <thead>
        <tr>
          <th scope="col">Changes</th>
          {heads.map((head) => (
            <th key={head} scope="col">
              {head}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {changes.map((change) => (
          <tr key={change.field}>
            <th scope="row">{change.label}</th>
            <td>{change.before ?? <i>{change.after === 'Changed inside' ? 'The parts as they are' : 'Empty'}</i>}</td>
            <td>{change.after ?? <i>Empty</i>}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
