// @ts-check
/**
 * The exhibits a visitor can work (ADR-0021). Each one is a section with
 * data-lab="name", drawn by the server in its first state; this file moves it.
 * The numbers come from models.js, which the server uses too. An exhibit that
 * needs no script (choices shown by CSS) is not listed here.
 */
import { all, find, on } from './core.js'
import { EDGE, lastOne, linePath, luckyBest, ORDER, publishChecks, readChecks, runningTotal, sharpe, strategies, survey, TOWN, trades, TRADES, WEEKS } from './models.js'

/** @typedef {import('./core.js').Cleanup} Cleanup */

/**
 * The parts of an exhibit, by data attribute.
 * @param {HTMLElement} lab
 */
function partsOf(lab) {
  /** @template {Element} T @param {string} name @param {new (...args: any[]) => T} type @returns {T} */
  const part = (name, type) => {
    const element = lab.querySelector(`[data-${name}]`)
    if (!(element instanceof type)) throw new Error(`${lab.dataset.lab}: ${name}`)
    return element
  }
  return part
}
const percent = (/** @type {number} */ value) => `${(value * 100).toFixed(0)}%`

/** @param {HTMLElement} lab */
function dhsWeights(lab) {
  const part = partsOf(lab)
  const input = part('in', HTMLInputElement)
  const out = part('out', HTMLElement)
  const says = part('says', HTMLElement)
  const raw = part('raw', SVGGElement)
  const people = [...part('people', SVGGElement).children]
  const [centreClass, aroundClass] = [people[0].getAttribute('class') ?? '', people[99].getAttribute('class') ?? '']
  const x = (/** @type {number} */ value) => 40 + (value / 0.4) * 560
  const draw = () => {
    const centre = Number(input.value)
    const now = survey(centre)
    out.textContent = String(centre)
    // The area of a dot is the number of people it answers for.
    people.forEach((person, index) => {
      const inside = index < centre
      person.setAttribute('class', inside ? centreClass : aroundClass)
      person.setAttribute('r', String(Math.min(11, Math.sqrt(inside ? now.weights.centre : now.weights.around) * 1.7)))
    })
    raw.setAttribute('transform', `translate(${x(now.raw)} 0)`)
    for (const kind of /** @type {const} */ (['raw', 'weighted'])) {
      const line = lab.querySelector(`[data-half="${kind}"]`)
      const y = kind === 'raw' ? 184 : 236
      line?.setAttribute('d', `M${-now.half[kind] * 1400} ${y}H${now.half[kind] * 1400}`)
    }
    const fair = centre === 30
    says.textContent = fair
      ? 'Thirty from the centre, seventy from around it: the sample is the town in small. Every answer stands for ten people, and counting is enough.'
      : `Count every answer once and the town says ${percent(now.raw)}. Let each centre answer stand for ${(TOWN.centre.people / centre).toFixed(0)} people and each other one for ${(TOWN.around.people / (100 - centre)).toFixed(1)}, and it says 24%, which is true. The price: these 100 answers are now worth about ${now.worth.toFixed(0)}.`
  }
  draw()
  return on(input, 'input', draw)
}

/** @param {HTMLElement} lab */
function fxilFills(lab) {
  const part = partsOf(lab)
  const input = part('in', HTMLInputElement)
  const slip = part('slip', HTMLInputElement)
  const out = part('out', HTMLElement)
  const says = part('says', HTMLElement)
  const line = part('line', SVGPathElement)
  const dot = part('dot', SVGCircleElement)
  const profits = trades()
  const scale = { x: (/** @type {number} */ index) => 40 + (index / TRADES) * 560, y: (/** @type {number} */ value) => 150 - value * 2.2 }
  const draw = () => {
    const cost = Number(input.value) + (slip.checked ? 0.3 : 0)
    const total = runningTotal(profits, cost)
    out.textContent = Number(input.value).toFixed(1)
    line.setAttribute('d', linePath(total, scale))
    dot.setAttribute('cy', scale.y(total[TRADES]).toFixed(1))
    const end = TRADES * (EDGE - cost)
    const outcome = Math.abs(end) < 0.5 ? 'nothing earned and nothing lost' : `${Math.abs(end).toFixed(0)} pips ${end > 0 ? 'earned' : 'lost'}`
    says.textContent =
      cost === 0
        ? `At the middle price: ${(TRADES * EDGE).toFixed(0)} pips earned. This is the chart people show.`
        : `At the middle price: ${(TRADES * EDGE).toFixed(0)} pips earned. At the prices one can really get: ${outcome}. ${end < -0.5 ? 'It is the same strategy.' : 'Less than the first chart promised, and closer to the truth.'}`
  }
  draw()
  return all([on(input, 'input', draw), on(slip, 'change', draw)])
}

/** @param {HTMLElement} lab */
function fxilOverfit(lab) {
  const part = partsOf(lab)
  const input = part('in', HTMLInputElement)
  const out = part('out', HTMLElement)
  const says = part('says', HTMLElement)
  const tally = part('tally', HTMLElement)
  const lines = part('lines', SVGGElement)
  const after = part('after', SVGGElement)
  const open = part('open', HTMLButtonElement)
  const fresh = part('new', HTMLButtonElement)
  const other = part('other', HTMLButtonElement)
  const plot = part('plot', SVGSVGElement)
  const looks = { quiet: '', mark: '' }
  for (const path of lines.children) {
    const name = path.getAttribute('class') ?? ''
    if (/mark/.test(name)) looks.mark = name
    else looks.quiet = name
  }
  const scale = { x: (/** @type {number} */ week) => 30 + (week / (WEEKS.shown + WEEKS.kept)) * 580, y: (/** @type {number} */ value) => 160 - value * 4.4 }
  let seed = 12
  /** @type {number[][]} */
  let returns = []
  let chosen = 0
  let opened = false
  const history = { tried: 0, held: 0 }

  const path = (/** @type {string} */ look, /** @type {string} */ d) => {
    const element = document.createElementNS('http://www.w3.org/2000/svg', 'path')
    element.setAttribute('class', look)
    element.setAttribute('d', d)
    return element
  }
  const shown = (/** @type {number} */ index) => sharpe(returns[index].slice(0, WEEKS.shown))

  /** @param {number} index */
  const choose = (index) => {
    if (opened) return
    chosen = index
    for (const line of [...lines.children]) {
      const mine = line.getAttribute('data-index') === String(index)
      line.setAttribute('class', mine ? looks.mark : looks.quiet)
      // The chosen line is drawn last, over the others.
      if (mine) lines.append(line)
    }
    const better = returns.filter((_, other) => shown(other) > shown(index)).length
    says.textContent = `${better === 0 ? `The best of ${returns.length}` : `Number ${better + 1} of ${returns.length}`}: a Sharpe ratio of ${shown(index).toFixed(1).replace('-', '−')}, profit measured against its ups and downs. Among ${returns.length} strategies without skill, luck alone is expected to push the best to about ${luckyBest(returns.length).toFixed(1)}.`
  }
  const draw = () => {
    opened = false
    returns = strategies(Number(input.value), seed)
    out.textContent = input.value
    after.replaceChildren()
    lines.replaceChildren(
      ...returns.map((weeks, index) => {
        const line = path(looks.quiet, linePath(runningTotal(weeks).slice(0, WEEKS.shown + 1), scale))
        line.dataset.index = String(index)
        return line
      }),
    )
    open.disabled = other.disabled = false
    choose(returns.reduce((top, _, index) => (shown(index) > shown(top) ? index : top), 0))
  }
  const reveal = () => {
    opened = true
    open.disabled = other.disabled = true
    const total = runningTotal(returns[chosen])
    const kept = total.slice(WEEKS.shown)
    after.replaceChildren(path(looks.mark, linePath(kept, { x: (index) => scale.x(index + WEEKS.shown), y: scale.y })))
    const later = sharpe(returns[chosen].slice(WEEKS.shown))
    const before = shown(chosen)
    history.tried += 1
    if (later >= before) history.held += 1
    says.textContent = `Before: ${before.toFixed(1)}. After: ${later.toFixed(1).replace('-', '−')}. ${later >= before ? 'This time luck stayed. That happens too, and it is why one good result is not enough.' : later > 0 ? 'Something is left, and it is luck as well. Draw again and see.' : 'The talent is gone, because it was never there.'}`
    tally.textContent = `You have trusted ${history.tried} ${history.tried === 1 ? 'strategy' : 'strategies'}. ${history.held === 0 ? 'None did as well afterwards.' : `${history.held} did as well afterwards.`}`
  }
  draw()
  return all([
    on(input, 'input', draw),
    on(open, 'click', reveal),
    on(fresh, 'click', () => {
      seed += 1
      draw()
    }),
    // The next best after the one chosen, and from the last back to the best.
    on(other, 'click', () => {
      const order = returns.map((_, index) => index).sort((a, b) => shown(b) - shown(a))
      choose(order[(order.indexOf(chosen) + 1) % order.length])
    }),
    // A line is thin, so a click takes the one that passes nearest.
    on(plot, 'click', (event) => {
      const matrix = plot.getScreenCTM()
      if (!(event instanceof MouseEvent) || !matrix) return
      const { x, y } = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse())
      const week = Math.round(((x - 30) / 580) * (WEEKS.shown + WEEKS.kept))
      if (week < 1 || week > WEEKS.shown) return
      const away = returns.map((weeks) => Math.abs(scale.y(runningTotal(weeks)[week]) - y))
      choose(away.indexOf(Math.min(...away)))
    }),
  ])
}

/** @param {string} text */
async function fingerprint(text) {
  const bytes = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)))
  return [...bytes].map((byte) => byte.toString(16).padStart(2, '0')).join('')
}

/** @param {HTMLElement} lab */
function fxilLedger(lab) {
  // Fingerprints need a secure page (https, or this computer).
  if (!globalThis.crypto?.subtle) return
  const part = partsOf(lab)
  const list = part('ledger', HTMLElement)
  const says = part('says', HTMLElement)
  const source = part('entries', HTMLElement)
  const buttons = { step: part('step', HTMLButtonElement), change: part('change', HTMLButtonElement), peek: part('peek', HTMLButtonElement), edit: part('edit', HTMLButtonElement), reset: part('reset', HTMLButtonElement) }
  /** @type {{ name: string, text: string }[]} */
  const plan = JSON.parse(source.dataset.entries ?? '[]')
  const words = ['Freeze it', 'Take the key', 'Look at the result', 'Finished']
  /** @type {{ name: string, text: string, previous: string, own: string }[]} */
  let chain = []
  const first = [...list.childNodes]

  const show = async () => {
    /** @type {Node[]} */
    const nodes = []
    let broken = false
    let expected = ''
    for (const entry of chain) {
      if (entry.previous !== expected) broken = true
      expected = await fingerprint(`${entry.previous}|${entry.name}|${entry.text}`)
      if (expected !== entry.own) broken = true
      const item = document.createElement('li')
      item.className = source.dataset.entryClass ?? ''
      item.toggleAttribute('data-broken', broken)
      const name = document.createElement('b')
      name.textContent = entry.name
      const text = document.createElement('span')
      text.textContent = entry.text
      const code = document.createElement('code')
      code.textContent = entry.own.slice(0, 24)
      item.append(name, text, code)
      nodes.push(item)
    }
    list.replaceChildren(...nodes)
    const done = chain.filter((entry) => plan.some((planned) => planned.name === entry.name)).length
    buttons.step.disabled = done >= plan.length || broken
    buttons.step.textContent = done === 0 ? 'Submit an idea' : (words[done - 1] ?? 'Finished')
    buttons.change.disabled = done === 0 || broken
    buttons.peek.disabled = done < plan.length || broken
    buttons.edit.disabled = chain.length < 2 || broken
    buttons.reset.disabled = chain.length === 0
  }
  /** @param {string} name @param {string} text */
  const append = async (name, text) => {
    const previous = chain.at(-1)?.own ?? ''
    chain.push({ name, text, previous, own: await fingerprint(`${previous}|${name}|${text}`) })
    await show()
  }
  const lines = [
    'Written down before anything was tested: the rules, the costs, and how many other ideas were thrown away on the way.',
    'Frozen. From here on, a different rule is a different idea, and starts again at the top.',
    'The key is taken. Even if the computer stops now, it counts as used.',
    'The result is in, good or bad. It is not a licence to trade: the lab has no way to grant one.',
  ]
  void append(plan[0].name, plan[0].text)
  return all([
    on(buttons.step, 'click', () => {
      const done = chain.filter((entry) => plan.some((planned) => planned.name === entry.name)).length
      const next = plan[done]
      if (!next) return
      says.textContent = lines[done]
      void append(next.name, next.text)
    }),
    on(buttons.change, 'click', () => {
      const frozen = chain.some((entry) => entry.name === plan[1].name)
      says.textContent = frozen
        ? 'Refused. It is frozen. A small improvement after the freeze is how people fool themselves, so it needs a new name and new months.'
        : 'Noted as one more variant. The more variants were tried, the better the final result has to be, so the count is part of the record.'
      if (!frozen) void append('Variant noted', 'One more version of the same idea was tried.')
    }),
    on(buttons.peek, 'click', () => {
      says.textContent = 'Refused, and nothing was read. The months were opened once. A second look would turn a test into a rehearsal.'
    }),
    on(buttons.edit, 'click', () => {
      chain[0] = { ...chain[0], text: 'The idea, exactly as good as it turned out to be.' }
      says.textContent = 'You changed the first entry. Its fingerprint no longer matches, and neither does anything after it. The ledger does not stop you. It shows what you did.'
      void show()
    }),
    on(buttons.reset, 'click', () => {
      chain = []
      says.textContent = 'Empty. In the real one there is no such button.'
      void show()
    }),
    () => list.replaceChildren(...first),
  ])
}

/** @param {HTMLElement} lab */
function axiisRequest(lab) {
  const part = partsOf(lab)
  const says = part('says', HTMLElement)
  const steps = [...part('steps', HTMLElement).children].filter((step) => step instanceof HTMLElement)
  const buttons = { next: part('next', HTMLButtonElement), yes: part('yes', HTMLButtonElement), no: part('no', HTMLButtonElement), again: part('again', HTMLButtonElement) }
  /** @type {{ ask: string, steps: { name: string, say: string, at?: string }[], end: string, declined?: string }[]} */
  const stories = JSON.parse(part('stories', HTMLElement).dataset.stories ?? '[]')
  const choices = [...lab.querySelectorAll('input[type="radio"]')].filter((choice) => choice instanceof HTMLInputElement)
  let story = stories[1]
  let at = -1
  /** @type {'going' | 'waiting' | 'done'} */
  let phase = 'going'
  let last = steps.length

  const paint = () => {
    steps.forEach((step, index) => {
      const info = story.steps[index]
      const [name, text] = step.children
      name.textContent = info.name
      text.textContent = info.say
      const state =
        index > last ? 'skip' : index < at || (phase === 'done' && index <= at) ? (info.at === 'stop' ? 'stop' : 'done') : index === at ? (phase === 'waiting' ? 'wait' : info.at === 'stop' ? 'stop' : 'now') : null
      if (state) step.setAttribute('data-at', state)
      else step.removeAttribute('data-at')
    })
    buttons.next.hidden = phase !== 'going'
    buttons.next.textContent = at < 0 ? 'Follow it' : 'Next step'
    buttons.yes.hidden = buttons.no.hidden = phase !== 'waiting'
    buttons.again.hidden = at < 0
  }
  /** @param {string} words */
  const finish = (words) => {
    phase = 'done'
    says.textContent = words
    paint()
    buttons.again.focus()
  }
  const next = () => {
    at += 1
    const step = story.steps[at]
    if (step.at === 'stop') {
      last = at
      finish(story.end)
      return
    }
    if (step.at === 'gate') {
      phase = 'waiting'
      says.textContent = 'It has stopped, and it is waiting for you. Do you let it?'
      paint()
      buttons.yes.focus()
      return
    }
    if (at === story.steps.length - 1) {
      finish(story.end)
      return
    }
    says.textContent = `${step.name}. ${step.say}`
    paint()
  }
  const restart = () => {
    at = -1
    phase = 'going'
    last = steps.length
    says.textContent = `“${story.ask}”`
    paint()
  }
  restart()
  return all([
    on(buttons.next, 'click', next),
    on(buttons.yes, 'click', () => {
      phase = 'going'
      says.textContent = 'You said yes. Only now does anything happen.'
      paint()
      buttons.next.focus()
    }),
    on(buttons.no, 'click', () => {
      last = at
      finish(story.declined ?? story.end)
    }),
    on(buttons.again, 'click', () => {
      restart()
      buttons.next.focus()
    }),
    ...choices.map((choice) =>
      on(choice, 'change', () => {
        story = stories[Number(choice.value) - 1] ?? story
        restart()
      }),
    ),
    () => {
      for (const step of steps) step.removeAttribute('data-at')
    },
  ])
}

/** @param {HTMLElement} lab */
function axiisGenerations(lab) {
  const input = partsOf(lab)('in', HTMLInputElement)
  const draw = () => {
    const value = Number(input.value)
    lab.style.setProperty('--cut', String(value / 100))
    input.setAttribute('aria-valuetext', value < 15 ? 'The rebuild' : value > 85 ? 'The first generation' : `${value}% first generation, ${100 - value}% rebuild`)
  }
  draw()
  return on(input, 'input', draw)
}

/** @param {HTMLElement} lab */
function realmallLastOne(lab) {
  const part = partsOf(lab)
  const input = part('in', HTMLInputElement)
  const rule = part('rule', HTMLInputElement)
  const out = part('out', HTMLElement)
  const says = part('says', HTMLElement)
  const x = (/** @type {number} */ time) => 90 + (time / (ORDER.longest + ORDER.writes)) * 520
  const buyers = [...lab.querySelectorAll('[data-buyer]')]
  const draw = () => {
    const delay = Number(input.value)
    const { first, second, sold } = lastOne(delay, rule.checked)
    out.textContent = String(delay)
    buyers.forEach((buyer, index) => {
      const person = index === 0 ? first : second
      const y = index === 0 ? 70 : 170
      const set = (/** @type {string} */ name, /** @type {Record<string, string | number>} */ values) => {
        for (const [key, value] of Object.entries(values)) buyer.querySelector(`[data-${name}]`)?.setAttribute(key, String(value))
      }
      set('press', { cx: x(person.from) })
      set('wait', { d: `M${x(person.from)} ${y}H${x(person.looks)}` })
      set('look', { cx: x(person.looks) })
      set('busy', { d: `M${x(person.looks)} ${y}H${x(person.writes)}` })
      set('sees', { x: x(person.looks) })
      set('end', { x: x(person.writes) + 12 })
      const [sees, end] = [buyer.querySelector('[data-sees]'), buyer.querySelector('[data-end]')]
      if (sees) sees.textContent = person.sees === 1 ? 'sees one' : 'sees none'
      if (end) end.textContent = person.sold ? 'sold' : 'told no'
    })
    says.textContent = rule.checked
      ? second.waits > 0
        ? `Eric waits ${second.waits} milliseconds, which nobody can feel. Then he sees an empty shelf and is told so. One object, one owner, however close together they press.`
        : 'Aline was finished before Eric looked, so he sees an empty shelf. The rule changed nothing this time. It is there for the other times.'
      : sold === 2
        ? 'Both looked before anything was written down, both saw one, and both were told yes. The shop has sold two of the only one it had.'
        : 'This time it works. That is what makes the mistake dangerous: test it slowly, by hand, and it always works.'
  }
  draw()
  return all([on(input, 'input', draw), on(rule, 'change', draw)])
}

/**
 * An exhibit that asks questions in order, and stops at the first "no".
 * @param {HTMLElement} lab
 * @param {() => { checks: import('./models.js').Check[], done: string, note?: string }} answer
 */
function questions(lab, answer) {
  const part = partsOf(lab)
  const says = part('says', HTMLElement)
  const rows = [...part('checks', HTMLElement).children]
  const draw = () => {
    const { checks, done, note = '' } = answer()
    const stop = checks.findIndex((check) => !check.pass)
    rows.forEach((row, index) => {
      const said = stop === -1 || index < stop ? 'yes' : index === stop ? 'no' : 'unasked'
      row.setAttribute('data-answer', said)
      const word = row.querySelector('[data-word]')
      if (word) word.textContent = said === 'unasked' ? 'not asked any more' : said
    })
    says.textContent = `${stop === -1 ? done : checks[stop].says}${note ? ` ${note}` : ''}`
  }
  draw()
  return on(lab, 'change', draw)
}
/** @param {HTMLElement} lab @param {string} name */
const chosen = (lab, name) => Number(lab.querySelector(`input[name="${name}"]:checked`)?.getAttribute('value') ?? 1)
/** @param {HTMLElement} lab @param {string} name */
const ticked = (lab, name) => lab.querySelector(`input[name="${name}"]:checked`) !== null

/** @param {HTMLElement} lab */
const renzDesk = (lab) =>
  questions(lab, () => ({
    checks: publishChecks({ who: chosen(lab, 'renz-who'), factor: ticked(lab, 'renz-factor'), picture: chosen(lab, 'renz-picture') }),
    done: 'Published. Visitors get a fixed copy of the page as it is now. The draft can go on changing, and they will not notice until somebody publishes again.',
    note: ticked(lab, 'renz-direct') ? 'Skipping the screen made no difference: the rule is in the database, and the button was only its polite face.' : '',
  }))

/** @param {HTMLElement} lab */
const princehqReader = (lab) =>
  questions(lab, () => {
    const [state, who, home] = [chosen(lab, 'phq-state'), chosen(lab, 'phq-who'), ticked(lab, 'phq-home')]
    const open = state === 3 && home
    return {
      checks: readChecks({ state, home, who }),
      done: open ? 'Here it is. Every page you have opened on this site has passed these three questions.' : 'I see it as it would look, in the real design, with a bar across the page that says so. The preview is made for me alone and is never stored.',
      note: who === 2 && !open ? 'Being signed in changes nothing here. The public address does not know me either.' : '',
    }
  })

/** @param {HTMLElement} lab */
function princehqScale(lab) {
  const part = partsOf(lab)
  const says = part('says', HTMLElement)
  const list = part('scale', HTMLElement)
  const kindOf = (/** @type {string} */ url) => (/\.css(\?|$)/.test(url) ? 'style' : /\.js(\?|$)/.test(url) ? 'script' : /\.woff2?(\?|$)/.test(url) ? 'font' : /\.(webp|avif|png|jpe?g|svg|ico)(\?|$)|^\/media\//.test(url) ? 'picture' : '')
  const weigh = () => {
    /** @type {Record<string, number>} */
    const bytes = { page: 0, style: 0, script: 0, font: 0, picture: 0 }
    let elsewhere = 0
    for (const entry of [...performance.getEntriesByType('navigation'), ...performance.getEntriesByType('resource')]) {
      if (!(entry instanceof PerformanceResourceTiming)) continue
      const url = new URL(entry.name, window.location.href)
      if (url.origin !== window.location.origin) elsewhere += 1
      const kind = entry.entryType === 'navigation' ? 'page' : kindOf(url.pathname)
      if (kind) bytes[kind] += entry.encodedBodySize
    }
    const most = Math.max(...Object.values(bytes), 1)
    for (const row of list.children) {
      const size = bytes[row.getAttribute('data-kind') ?? ''] ?? 0
      row.querySelector('[data-bar]')?.setAttribute('width', String((size / most) * 100))
      const words = row.querySelector('[data-kb]')
      if (words) words.textContent = size === 0 ? 'none' : `${Math.max(1, Math.round(size / 1000))} KB`
    }
    const total = Object.values(bytes).reduce((sum, value) => sum + value, 0)
    const cookies = document.cookie === '' ? 0 : document.cookie.split(';').length
    says.textContent = `${Math.round(total / 1000)} KB in all. ${elsewhere === 0 ? 'Everything came from this address' : `${elsewhere} ${elsewhere === 1 ? 'file' : 'files'} came from somewhere else`}, and ${cookies === 0 ? 'this page has set no cookie that a script can read' : `there ${cookies === 1 ? 'is one cookie' : `are ${cookies} cookies`} a script can read`}. Nothing here follows you.`
  }
  return on(part('weigh', HTMLButtonElement), 'click', weigh)
}

/** @type {Record<string, (lab: HTMLElement) => Cleanup | undefined>} */
const LABS = {
  'dhs-weights': dhsWeights,
  'fxil-fills': fxilFills,
  'fxil-overfit': fxilOverfit,
  'fxil-ledger': fxilLedger,
  'axiis-request': axiisRequest,
  'axiis-generations': axiisGenerations,
  'realmall-last-one': realmallLastOne,
  'renz-desk': renzDesk,
  'princehq-reader': princehqReader,
  'princehq-scale': princehqScale,
}

/** Starts one exhibit. @param {HTMLElement} lab @param {((lab: HTMLElement) => Cleanup | undefined) | undefined} begin @returns {Cleanup} */
function start(lab, begin) {
  /** @type {Cleanup | undefined} */
  let stop
  try {
    stop = begin?.(lab)
  } catch (error) {
    // One broken exhibit must not take the others down; its first state stays readable.
    console.error(`[enhance] ${lab.dataset.lab}`, error)
  }
  if (stop) lab.setAttribute('data-live', '')
  return () => {
    stop?.()
    lab.removeAttribute('data-live')
  }
}

export function labs() {
  const found = find('[data-lab]', HTMLElement)
  const known = found.filter((lab) => (lab.dataset.lab ?? '') in LABS)
  const research = found.filter((lab) => lab.dataset.lab?.startsWith('explore-'))
  const others = found.filter((lab) => !known.includes(lab) && !research.includes(lab))
  /** @type {Cleanup[]} */
  const stops = known.map((lab) => start(lab, LABS[lab.dataset.lab ?? '']))
  let over = false
  // The exhibits of the design studies come in a file of their own, for the pages that have one.
  if (others.length > 0) {
    void import('./study-labs.js').then(({ STUDY_LABS }) => {
      if (!over) stops.push(...others.map((lab) => start(lab, STUDY_LABS[lab.dataset.lab ?? ''])))
    })
  }
  if (research.length > 0) {
    void import('./research-labs.js').then(({ RESEARCH_LABS }) => {
      if (!over) stops.push(...research.map((lab) => start(lab, RESEARCH_LABS[lab.dataset.lab ?? ''])))
    })
  }
  return () => {
    over = true
    for (const stop of stops) stop()
  }
}
