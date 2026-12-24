import { lastOne, ORDER, publishChecks, readChecks } from '../../../public/enhance/models.js'
import type { ExhibitProps } from '../heading'
import { Choices, Lab } from './Lab'
import styles from './labs.module.css'

// The exhibits of the RealMall, RENZ and PrinceHQ rooms (ADR-0021, S6-C). The
// rules are those of the real systems; the people, times and records are invented.

/** The questions a system asks, in order. The first "no" ends it. */
function Checks({ checks }: { checks: { asks: string; pass: boolean }[] }) {
  const stop = checks.findIndex((check) => !check.pass)
  return (
    <ol className={styles.checks} data-checks="">
      {checks.map((check, index) => (
        <li key={check.asks} className={styles.check} data-answer={stop === -1 || index < stop ? 'yes' : index === stop ? 'no' : 'unasked'}>
          <b>{check.asks}</b>
          <span data-word="">{stop === -1 || index < stop ? 'yes' : index === stop ? 'no' : 'not asked any more'}</span>
        </li>
      ))}
    </ol>
  )
}

export const SHELF = { x: (time: number) => 90 + (time / (ORDER.longest + ORDER.writes)) * 520, first: 70, second: 170 }

/** Two buyers, one object: what a reservation is for. */
export function RealmallLastOne({ headingLevel }: ExhibitProps = {}) {
  const delay = 40
  const { first, second } = lastOne(delay, false)
  const { x } = SHELF
  return (
    <Lab
      name="realmall-last-one"
      headingLevel={headingLevel}
      title="The last one on the shelf"
      intro="One object is left and two people want it. Move the second person a little later, and watch whether the shop sells the same thing twice. Then switch on the rule."
      basis={`The times are invented: a shop that needs ${ORDER.writes} milliseconds to write an order down. The rule is RealMall’s own: looking at the stock and taking it happen in one move.`}
    >
      <div className={styles.floor}>
        <div className={styles.stage}>
          <svg viewBox="0 0 640 240" aria-hidden="true" focusable="false">
            {[
              { name: 'Aline', y: SHELF.first, person: first },
              { name: 'Eric', y: SHELF.second, person: second },
            ].map(({ name, y, person }, index) => (
              <g key={name} data-buyer={index + 1}>
                <text className={styles.text} x="20" y={y + 5}>
                  {name}
                </text>
                <path className={styles.quiet} d={`M${x(0)} ${y}H620`} />
                <path className={styles.dash} data-wait="" d={`M${x(person.from)} ${y}H${x(person.looks)}`} />
                <path className={styles.mark} data-busy="" d={`M${x(person.looks)} ${y}H${x(person.writes)}`} />
                <circle className={styles.fillInk} data-press="" cx={x(person.from)} cy={y} r="4" />
                <circle className={styles.fillMark} data-look="" cx={x(person.looks)} cy={y} r="7" />
                <text className={styles.textQuiet} data-sees="" x={x(person.looks)} y={y - 20}>
                  {person.sees === 1 ? 'sees one' : 'sees none'}
                </text>
                <text className={styles.text} data-end="" x={x(person.writes) + 12} y={y + 34} textAnchor="middle">
                  {person.sold ? 'sold' : 'told no'}
                </text>
              </g>
            ))}
          </svg>
        </div>
        <div className={styles.side}>
          <label className={`${styles.control} ${styles.needsScript}`}>
            <span>
              Eric presses <b data-out="">{delay}</b> milliseconds later
            </span>
            <input type="range" min={0} max={ORDER.longest} step={10} defaultValue={delay} data-in="" />
          </label>
          <label className={`${styles.choice} ${styles.needsScript}`}>
            <input type="checkbox" data-rule="" />
            <span>Look and take in one move</span>
          </label>
          <p className={styles.says} role="status" data-says="">
            Both looked before anything was written down, both saw one, and both were told yes. The shop has sold two of the only one it had.
          </p>
        </div>
      </div>
    </Lab>
  )
}

const FIRST_DESK = { who: 1, factor: true, picture: 2 }

/** Try to publish a page on a construction company's website. */
export function RenzDesk({ headingLevel }: ExhibitProps = {}) {
  const checks = publishChecks(FIRST_DESK)
  return (
    <Lab
      name="renz-desk"
      headingLevel={headingLevel}
      title="Try to publish this page"
      intro="A page about a finished building is ready, with one picture. Choose who presses the button and which picture it is. The database answers, not the screen."
      basis="An illustration: no real building, person or photograph. The questions and their order follow the platform’s own rules, shortened."
    >
      <div className={styles.floor}>
        <div className={styles.side}>
          <Checks checks={checks} />
          <p className={styles.says} role="status" data-says="">
            {checks.find((check) => !check.pass)?.says}
          </p>
        </div>
        <div className={`${styles.side} ${styles.first} ${styles.needsScript}`}>
          <Choices name="renz-who" legend="Who presses the button" options={['Someone who prepares pages', 'Someone who may publish them']} chosen={FIRST_DESK.who} />
          <Choices name="renz-picture" legend="The picture" options={['A photograph, rights written down', 'An artist’s impression', 'A photograph from a phone, origin unknown']} chosen={FIRST_DESK.picture} />
          <label className={styles.choice}>
            <input type="checkbox" name="renz-factor" defaultChecked />
            <span>They confirmed a second factor just now</span>
          </label>
          <label className={styles.choice}>
            <input type="checkbox" name="renz-direct" />
            <span>They skip the screen and write to the database directly</span>
          </label>
        </div>
      </div>
    </Lab>
  )
}

const FIRST_READER = { state: 2, home: true, who: 1 }

/** Who gets to read one sentence of this site. */
export function PrincehqReader({ headingLevel }: ExhibitProps = {}) {
  const checks = readChecks(FIRST_READER)
  return (
    <Lab
      name="princehq-reader"
      headingLevel={headingLevel}
      title="Who gets to read this sentence?"
      intro="Everything I write here starts as a private draft. Set the switches the way I would, choose who is asking, and see what they get."
      basis="A simplified copy of the rules this site applies to every page you open. The sentence is invented."
    >
      <div className={styles.floor}>
        <div className={styles.side}>
          <Checks checks={checks} />
          <p className={styles.says} role="status" data-says="">
            {checks.find((check) => !check.pass)?.says}
          </p>
        </div>
        <div className={`${styles.side} ${styles.first} ${styles.needsScript}`}>
          <Choices name="phq-state" legend="The sentence is" options={['a draft', 'published, but private', 'published and public']} chosen={FIRST_READER.state} />
          <Choices name="phq-who" legend="It is asked for by" options={['you', 'me, on the address you use', 'me, previewing it in the Control Room']} chosen={FIRST_READER.who} />
          <label className={styles.choice}>
            <input type="checkbox" name="phq-home" defaultChecked />
            <span>The project it belongs to is public</span>
          </label>
        </div>
      </div>
    </Lab>
  )
}

const KINDS = [
  { key: 'page', name: 'The page itself' },
  { key: 'style', name: 'Styles' },
  { key: 'script', name: 'Scripts' },
  { key: 'font', name: 'Letters' },
  { key: 'picture', name: 'Pictures' },
]

/** What the page in front of the visitor weighs, measured in their own browser. */
export function PrincehqScale({ headingLevel }: ExhibitProps = {}) {
  return (
    <Lab
      name="princehq-scale"
      headingLevel={headingLevel}
      title="Weigh this page"
      intro="Many sites send more code than words. This exhibit asks your own browser what it was given to show the page you are reading, and what I left on your device."
      basis="Not invented for once: the numbers are measured in your browser when you press the button, and they are not sent anywhere. The example in words was measured on my machine."
    >
      <div className={styles.floor}>
        <div className={styles.side}>
          <dl className={styles.scale} data-scale="">
            {KINDS.map((kind) => (
              <div key={kind.key} data-kind={kind.key}>
                <dt>{kind.name}</dt>
                <dd>
                  <span className={styles.scaleBar} aria-hidden="true">
                    <svg viewBox="0 0 100 6" preserveAspectRatio="none" focusable="false" aria-hidden="true">
                      <rect className={styles.fillMark} width="0" height="6" data-bar="" />
                    </svg>
                  </span>
                  <b data-kb="">not weighed yet</b>
                </dd>
              </div>
            ))}
          </dl>
        </div>
        <div className={`${styles.side} ${styles.first}`}>
          <div className={`${styles.buttons} ${styles.needsScript}`}>
            <button type="button" className={`${styles.button} ${styles.primary}`} data-weigh="">
              Weigh it
            </button>
          </div>
          <p className={styles.says} role="status" data-says="">
            The homepage used to send 168 KB of scripts, almost all of them the framework’s own and never used. It sends 24 KB now, and it works without them.
          </p>
        </div>
      </div>
    </Lab>
  )
}
