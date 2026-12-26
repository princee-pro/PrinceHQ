import type { AdminViewServerProps } from 'payload'

import { ago } from '@/admin/content'
import { CHECKS, type CheckKey, type Finding, type Level } from '@/admin/health'
import { counted } from '@/admin/overview'
import { readOutside } from '@/admin/outside'
import { readHealth } from '@/admin/site-health'

import { AskOutside } from './AskOutside'
import { SetAside } from './SetAside'
import { ownerOf, Shell } from './Shell'

const PATH = '/admin/health'
const LEVELS: { level: Level; title: string; about: string }[] = [
  { level: 'broken', title: 'Needs fixing', about: 'A visitor can run into these.' },
  { level: 'gap', title: 'Missing', about: 'Nothing is broken. These records would be stronger with it.' },
  { level: 'idea', title: 'Worth a look', about: 'Suggestions. The site compared your own texts; nothing is changed unless you change it.' },
]
const MOST = 12

function Findings({ check, findings }: { check: CheckKey; findings: Finding[] }) {
  return (
    <article className="phq-check" id={check}>
      <h3>{CHECKS[check].title}</h3>
      <p className="phq-quiet">{CHECKS[check].about}</p>
      <ul className="phq-rows">
        {findings.slice(0, MOST).map((finding) => (
          <li key={finding.id}>
            <p className="phq-rows__main">
              <a href={finding.href}>{finding.record}</a> {finding.says}
            </p>
            <SetAside id={finding.id} label={`${finding.record} ${finding.says}`} stillTrue={check === 'old'} />
          </li>
        ))}
      </ul>
      {findings.length > MOST ? <p className="phq-quiet">And {findings.length - MOST} more.</p> : null}
    </article>
  )
}

export async function HealthView(view: AdminViewServerProps) {
  const user = ownerOf(view, PATH)
  const [{ findings, setAside, records }, outside] = await Promise.all([readHealth(view.payload, user), readOutside(view.payload, user)])
  const of = (check: CheckKey) => findings.filter((finding) => finding.check === check)
  const keys = Object.keys(CHECKS) as CheckKey[]
  // Nobody asked yet: that check has not passed.
  const passed = keys.filter((check) => of(check).length === 0 && (check !== 'outside' || outside !== null))
  const broken = findings.filter(({ level }) => level === 'broken').length
  return (
    <Shell
      view={view}
      steps={[{ label: 'Website health' }]}
      title="Website health"
      lede={`${keys.length} checks went through ${records} records just now. ${broken === 0 ? 'Nothing is broken.' : `${counted(broken, 'thing').replace(/^./, (letter) => letter.toUpperCase())} ${broken === 1 ? 'needs' : 'need'} fixing.`}`}
    >
      {LEVELS.map(({ level, title, about }) => {
        const own = keys.filter((check) => CHECKS[check].level === level && of(check).length > 0)
        if (own.length === 0) return null
        return (
          <section key={level} className="phq-section" aria-labelledby={`phq-${level}`} data-level={level}>
            <h2 id={`phq-${level}`}>{title}</h2>
            <p className="phq-quiet">{about}</p>
            <div className="phq-checks">
              {own.map((check) => (
                <Findings key={check} check={check} findings={of(check)} />
              ))}
            </div>
          </section>
        )
      })}
      <section className="phq-section" aria-labelledby="phq-outside">
        <h2 id="phq-outside">Links to other sites</h2>
        <p className="phq-quiet">
          {outside
            ? `Asked ${ago(outside.at)}: ${outside.asked - outside.gone.length - outside.unsure.length} of ${outside.asked} answered, ${outside.gone.length === 0 ? 'none is gone' : `${outside.gone.length} ${outside.gone.length === 1 ? 'is' : 'are'} gone`}.${outside.unsure.length > 0 ? ` ${outside.unsure.length} would not say: ${[...new Set(outside.unsure.map((address) => new URL(address).hostname.replace(/^www\./, '')))].slice(0, 6).join(', ')}. Some sites turn every program away, so open those yourself.` : ''}`
            : 'Your computer asks each address once whether something is still there. It happens only when you press the button.'}
        </p>
        <AskOutside again={outside !== null} />
      </section>
      <section className="phq-section" aria-labelledby="phq-passed">
        <h2 id="phq-passed">In order</h2>
        <ul className="phq-passed">
          {passed.map((check) => (
            <li key={check}>{CHECKS[check].about}</li>
          ))}
        </ul>
      </section>
      {setAside.length > 0 ? (
        <section className="phq-section" aria-labelledby="phq-aside">
          <h2 id="phq-aside">Set aside by you</h2>
          <ul className="phq-rows">
            {setAside.map((finding) => (
              <li key={finding.id}>
                <p className="phq-rows__main">
                  <a href={finding.href}>{finding.record}</a> {finding.says}
                </p>
                <SetAside id={finding.id} label={`${finding.record} ${finding.says}`} back />
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </Shell>
  )
}
