import { REQUESTS } from '@/content/axiis-request'

import type { ExhibitProps } from '../heading'
import { Choices, Lab } from './Lab'
import styles from './labs.module.css'

// The exhibits of the AXIIS room (ADR-0021): how it is designed to work,
// never a view of a running system.

/** Follow a request through the system, and be the one who decides at the gate. */
export function AxiisRequest({ headingLevel }: ExhibitProps = {}) {
  const story = REQUESTS[1]
  return (
    <Lab
      name="axiis-request"
      headingLevel={headingLevel}
      title="Send something through, and be the gate"
      intro="Choose a request and follow it. One passes freely. One stops and waits for you. One never gets that far."
      basis="An illustration of the design. Nothing is sent, read or paid, and no AI answers here."
    >
      <div className={styles.floor}>
        <ol className={styles.steps} data-steps="">
          {story.steps.map((step) => (
            <li key={step.name} className={styles.step}>
              <b>{step.name}</b>
              <p>{step.say}</p>
            </li>
          ))}
        </ol>
        <div className={`${styles.side} ${styles.first}`}>
          <div className={styles.needsScript}>
            <Choices name="axiis-ask" legend="Ask it to" options={REQUESTS.map((request) => request.ask)} chosen={2} />
          </div>
          <div className={`${styles.buttons} ${styles.needsScript}`}>
            <button type="button" className={`${styles.button} ${styles.primary}`} data-next="">
              Follow it
            </button>
            <button type="button" className={`${styles.button} ${styles.primary}`} data-yes="" hidden>
              Approve
            </button>
            <button type="button" className={styles.button} data-no="" hidden>
              Decline
            </button>
            <button type="button" className={styles.button} data-again="" hidden>
              Start again
            </button>
          </div>
          <p className={styles.says} role="status" data-says="">
            “{story.ask}”
          </p>
        </div>
      </div>
      {/* The stories, for the enhancement layer. Data in an attribute, not a script: the CSP stays strict. */}
      <div hidden data-stories={JSON.stringify(REQUESTS)} />
    </Lab>
  )
}

const MODELS = [
  { name: 'The strongest hosted model', note: 'Best answers. Needs the internet, a provider that is up, and quota that is left.' },
  { name: 'A second hosted model', note: 'Another company, so one outage does not take both.' },
  { name: 'A model on my own machine', note: 'Slower and smaller. Works on a train, and nothing I say leaves the room.' },
]

/** Who answers when a model is gone? */
export function AxiisModels({ headingLevel }: ExhibitProps = {}) {
  return (
    <Lab
      name="axiis-models"
      headingLevel={headingLevel}
      title="Take the models away"
      intro="A system that is one company’s model with a nice face stops when that company does. AXIIS asks down a list. Untick the models and see who is left to answer."
      basis="The order is an example. The idea is in both generations: models are parts that can be exchanged."
    >
      <div className={styles.floor}>
        <div className={styles.models}>
          {MODELS.map((model, index) => (
            <label key={model.name} className={styles.model} data-model={index + 1}>
              <input type="checkbox" name={`axiis-model-${index + 1}`} defaultChecked />
              <b>{model.name}</b>
              <span className={styles.answers}>answers</span>
              <small>{model.note}</small>
            </label>
          ))}
          <div className={styles.model} data-model="4">
            <span className={styles.dot} />
            <b>No model at all</b>
            <span className={styles.answers}>answers</span>
            <small>Rules, memory, schedules and anything already learned as a procedure.</small>
          </div>
        </div>
        <div className={styles.side}>
          <p className={`${styles.says} ${styles.withHosted}`}>
            Everything works. The difference between the first and the second is quality and price, never whether there is an answer.
          </p>
          <p className={`${styles.says} ${styles.onlyLocal}`}>
            Offline, and still thinking. Long questions take longer, and anything that needs the internet waits in a queue and says so.
          </p>
          <p className={`${styles.says} ${styles.onlyRules}`}>
            No model is left, and the lights stay on: reminders arrive, files are kept, the gate stays shut. It cannot reason about something new, and it tells you that instead of
            guessing.
          </p>
        </div>
      </div>
    </Lab>
  )
}

/** Words lean to the side of their drawing, so both can be read with the slider in the middle. */
const box = (x: number, y: number, width: number, height: number, words: string, tone: 'ink' | 'mark' | 'dash' = 'ink', side: 'start' | 'middle' | 'end' = 'middle') => (
  <g key={words}>
    <rect className={styles[tone]} x={x} y={y} width={width} height={height} />
    <text className={styles.text} x={side === 'start' ? x + 20 : side === 'end' ? x + width - 20 : x + width / 2} y={y + height / 2 + 5} textAnchor={side}>
      {words}
    </text>
  </g>
)

/** The first AXIIS and the rebuild, one drawing over the other. */
export function AxiisGenerations({ headingLevel }: ExhibitProps = {}) {
  return (
    <Lab
      name="axiis-generations"
      headingLevel={headingLevel}
      title="Slide from one to the other"
      intro="The first generation taught me what I wanted. It also taught me that one program holding everything cannot be made safe piece by piece."
      basis="Drawn from the two repositories, simplified. The rebuild is young: its first slice runs, and most of its boxes are still only designed."
    >
      {/* eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- a scrollable region must be focusable to be panned by keyboard */}
      <div className={styles.compareFrame} role="region" aria-label="The two drawings" tabIndex={0}>
        <div className={styles.compare}>
          <div>
            <p className={styles.plateName}>The first generation: one program</p>
            <svg viewBox="0 0 960 440" aria-hidden="true" focusable="false">
              {box(30, 24, 900, 46, 'Web pages and phone, talking to one server', 'ink', 'start')}
              <rect className={styles.ink} x="30" y="100" width="900" height="250" />
              {['Planner', 'Goals', 'Model router', 'Memory', 'Browser agent', 'Permissions', 'Governance', 'Approval modes'].map((words, index) =>
                box(60 + (index % 4) * 215, 126 + Math.floor(index / 4) * 104, 190, 76, words, words === 'Approval modes' ? 'mark' : 'ink'),
              )}
              <path
                className={styles.quiet}
                d="M250 164H275M465 164H490M680 164H705M155 202V230M370 202V230M585 202V230M800 202V230M250 268H275M465 268H490M680 268H705M250 180L275 252M465 180L490 252M680 180L705 252"
              />
              {box(30, 372, 900, 46, 'One database, reached from everywhere', 'ink', 'start')}
            </svg>
          </div>
          <div>
            <p className={styles.plateName}>The rebuild: three programs with a contract between them</p>
            <svg viewBox="0 0 960 440" aria-hidden="true" focusable="false">
              {box(30, 24, 900, 60, 'Desktop: conversation, memory, goals, approvals', 'ink', 'end')}
              <path className={styles.mark} d="M480 84V128" />
              <text className={styles.textQuiet} x="494" y="111">
                versioned contract
              </text>
              {box(30, 128, 900, 74, 'Host: processes, permissions, identity, recovery', 'mark', 'end')}
              <path className={styles.ink} d="M250 202V246M710 202V246" />
              <rect className={styles.ink} x="30" y="246" width="440" height="172" />
              <text className={styles.text} x="48" y="272">
                Core: thinks, and touches nothing by itself
              </text>
              {['Plan', 'Memory', 'Goals', 'Skills', 'Models', 'Reflect'].map((words, index) =>
                box(48 + (index % 3) * 138, 288 + Math.floor(index / 3) * 62, 126, 50, words, index === 0 || index === 4 ? 'ink' : 'dash'),
              )}
              <rect className={styles.ink} x="490" y="246" width="440" height="172" />
              <text className={styles.text} x="508" y="272">
                Hands: the only way to the computer
              </text>
              {['Apps', 'Browser', 'Files', 'Terminal', 'Screen', 'Keyboard'].map((words, index) =>
                box(508 + (index % 3) * 138, 288 + Math.floor(index / 3) * 62, 126, 50, words, 'dash'),
              )}
            </svg>
          </div>
        </div>
      </div>
      <label className={`${styles.control} ${styles.needsScript}`}>
        <span className={styles.ends}>
          <span>The first generation</span>
          <span>The rebuild</span>
        </span>
        <input
          type="range"
          min={0}
          max={100}
          step={1}
          defaultValue={50}
          data-in=""
          aria-label="Slide between the first generation and the rebuild"
          aria-valuetext="Half and half"
        />
      </label>
      <p className={styles.basis}>In the drawing of the rebuild, a dashed box is designed and not built yet.</p>
      <details className={styles.words}>
        <summary>Both drawings in words</summary>
        <p>
          The first generation: web pages and a phone talk to one server. Inside that one program are the planner, goals, a model router, memory, a browser agent, permissions, governance and the
          approval modes, each able to reach the others. All of them use one database.
        </p>
        <p>
          The rebuild: a desktop application talks to the host through a versioned contract. The host manages processes, permissions, identity and recovery. Under it stand two parts that cannot
          reach each other: the core, which plans, remembers and reflects, and the hands, which are the only way to applications, the browser, files, the terminal and the screen.
        </p>
      </details>
    </Lab>
  )
}
