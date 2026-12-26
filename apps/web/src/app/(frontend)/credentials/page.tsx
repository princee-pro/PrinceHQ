import { CredentialLibrary, type PanelData } from '@/components/library/CredentialLibrary'
import { Band, learningStyles as styles, PageOpening } from '@/components/learning'
import { credentialsOpening } from '@/components/openings'
import { appliedOf, arrangementsOf, entriesOf, railOf } from '@/content/library'
import { ordered } from '@/content/record'
import { credentialHref, getLearning, getWings } from '@/server/public-data'

import { shared } from '../_components/shared'

export const revalidate = 60

export const generateMetadata = () => shared('/credentials', {
  title: 'Credentials',
  description: 'Every programme and course of mine, by institution, subject, skill, date or proof, with the certificate and the issuer’s own page wherever they exist.',
})

/** The credential library (ADR-0037): every programme and course, arranged by what a visitor looks for. */
export default async function CredentialsPage() {
  const [wings, learning] = await Promise.all([getWings(), getLearning()])
  const entries = entriesOf(learning.programmes, learning.standalone)
  const evidence = new Map(learning.skills.map((item) => [item.skill.slug, item]))
  const records = [...learning.programmes.flatMap((programme) => [programme, ...programme.courses]), ...learning.standalone]
  const panels = entries.flatMap((entry): PanelData[] => {
    const credential = records.find(({ id }) => id === entry.id)
    if (!credential) return []
    const programme = learning.programmes.find(({ id }) => id === entry.programme?.id)
    const position = !entry.isProgramme && programme && ordered(programme.courses) ? { number: programme.courses.findIndex(({ id }) => id === entry.id) + 1, of: programme.courses.length } : null
    return [{ entry, credential, href: credentialHref(credential), applied: appliedOf(entry.skills, evidence), position }]
  })

  return (
    <>
      <PageOpening
        trail={[]}
        title="Credentials"
        lede={wings.archive.intro ?? 'The programmes I have completed, the courses inside them, and a link to the issuer’s own page wherever one exists.'}
        art={wings.archive.drawing ? credentialsOpening() : null}
      />
      {entries.length > 0 ? (
        <CredentialLibrary entries={entries} arrangements={arrangementsOf(entries)} rail={railOf(entries)} panels={panels} />
      ) : (
        <Band id="none-title" title="Nothing published yet" surface="paper">
          <p className={styles.lede}>Certificates appear here once they are published.</p>
        </Band>
      )}
    </>
  )
}
