import type { Part } from './parts'

// Ready-made beginnings (ADR-0040). Each is an order of parts that has worked
// on this site, with a question to him where his own words belong. They hold
// no facts: nothing here could be true about anybody.

const paragraph = (text: string) => ({ type: 'paragraph', version: 1, format: '', indent: 0, direction: 'ltr', textFormat: 0, textStyle: '', children: [{ type: 'text', version: 1, detail: 0, format: 0, mode: 'normal', style: '', text }] })
const prose = (...texts: string[]) => ({ root: { type: 'root', version: 1, format: '', indent: 0, direction: 'ltr', children: texts.map((text) => paragraph(`⟦${text}⟧`)) } })
const ask = (text: string) => `⟦${text}⟧`

export type Template = { key: string; name: string; note: string; parts: Part[] }

export const TEMPLATES: Template[] = [
  {
    key: 'project-page',
    name: 'A page of a project',
    note: 'What this part of it does, how it is put together, how far it has got, and what people ask about it.',
    parts: [
      { blockType: 'narrative', heading: 'In short', body: prose('What does this part do, in three sentences, for someone who has never seen it?', 'Why does it exist? What was there before?') },
      { blockType: 'layers', heading: 'How it is put together', look: 'across', items: [{ name: ask('The first layer'), plain: ask('What it does, in plain words'), technical: ask('The same thing for an engineer'), refuses: ask('What it will not do, or leave this empty') }] },
      { blockType: 'standings', heading: 'Where it stands', look: 'across', items: [{ part: ask('A part that works'), state: 'works', note: ask('What exactly works') }, { part: ask('A part you are building'), state: 'in-development', note: ask('What is missing') }, { part: ask('A part that is only planned'), state: 'planned' }] },
      { blockType: 'questions', heading: 'Ask me about this', items: [{ question: ask('A question an engineer would ask'), answer: ask('Your short answer') }] },
    ],
  },
  {
    key: 'research-page',
    name: 'A research page',
    note: 'A question, what the data can answer, the method step by step, and what it cannot say.',
    parts: [
      { blockType: 'narrative', heading: 'The question', body: prose('What do you want to know, and who would act differently if they knew it?') },
      { blockType: 'table', heading: 'What the data can answer', look: 'across', caption: ask('What this table compares'), rows: '⟦Source⟧ | ⟦What it holds⟧ | ⟦What it cannot say⟧\n⟦First source⟧ | ⟦…⟧ | ⟦…⟧', note: ask('Where the data comes from, and under which terms you use it') },
      { blockType: 'pipeline', heading: 'The method', look: 'across', stages: [{ name: ask('First step'), status: 'planned', description: ask('What goes in, what comes out') }, { name: ask('Second step'), status: 'planned', description: ask('…') }, { name: ask('How the result is checked'), status: 'planned', description: ask('…') }] },
      { blockType: 'principles', heading: 'What it will not claim', look: 'apart across', items: [{ statement: ask('A conclusion this work cannot support'), rationale: ask('Why not') }] },
      { blockType: 'evidence', heading: 'Sources', items: [{ label: ask('The name of the source'), url: ask('https address'), kind: 'document' }] },
    ],
  },
  {
    key: 'article',
    name: 'An article',
    note: 'One claim, the case for it, the best reason against it, and what you take from it.',
    parts: [
      { blockType: 'narrative', body: prose('Begin with something that happened. What did you see?', 'What do you claim, in one sentence?') },
      { blockType: 'narrative', heading: ask('The case for it'), body: prose('What makes you think so? Show one example in full rather than five in a line.') },
      { blockType: 'narrative', heading: ask('The best reason against it'), body: prose('What would a careful person answer?'), look: 'apart' },
      { blockType: 'narrative', heading: ask('What I take from it'), body: prose('What do you do differently now?') },
    ],
  },
  {
    key: 'how-it-works',
    name: 'How something works',
    note: 'A section: steps across the page, then the words for them.',
    parts: [
      { blockType: 'pipeline', heading: ask('How … works'), look: 'across', stages: [{ name: ask('It begins with'), status: 'done', description: ask('…') }, { name: ask('Then'), status: 'done', description: ask('…') }, { name: ask('It ends with'), status: 'done', description: ask('…') }] },
      { blockType: 'narrative', body: prose('Which of these steps surprises people? Explain that one.') },
    ],
  },
  {
    key: 'decision',
    name: 'A decision, with its price',
    note: 'A section: what had to be decided, what you chose, and where you were wrong first.',
    parts: [
      { blockType: 'decisions', heading: ask('What had to be decided'), items: [{ question: ask('The question'), choice: ask('What you chose'), why: ask('Why'), price: ask('What it costs'), others: ask('What else was possible, one per line') }] },
      { blockType: 'turns', heading: 'Where I changed my mind', look: 'across', items: [{ before: ask('What you thought first'), happened: ask('What happened'), after: ask('What you do now') }] },
    ],
  },
  {
    key: 'now-and-next',
    name: 'Now, next and not',
    note: 'A section: what works, what is on its way, what you decided against.',
    parts: [{ blockType: 'standings', heading: ask('Where … stands'), look: 'across', items: [{ part: ask('Works'), state: 'works', note: ask('…') }, { part: ask('On its way'), state: 'in-development', note: ask('…') }, { part: ask('Decided against'), state: 'ruled-out', note: ask('Why') }] }],
  },
]
