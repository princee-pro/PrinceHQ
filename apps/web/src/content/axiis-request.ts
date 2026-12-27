// The journey of a request through AXIIS (ADR-0021), as designed. Used by the
// server for the first state and handed to the enhancement layer as data.

export type RequestStep = { name: string; say: string; at?: 'gate' | 'stop' }
export type RequestStory = { ask: string; /** How far it gets, in a breath: for the homepage. */ brief: string; steps: RequestStep[]; end: string; declined?: string }

export const REQUESTS: RequestStory[] = [
  {
    ask: 'Summarise my notes from this week',
    brief: 'Reading needs no permission. It is done.',
    steps: [
      { name: 'Hear it', say: 'By text or by voice. Every way in leads to the same place.' },
      { name: 'Understand it', say: 'A summary, of notes, from the last seven days. Nothing in it changes the world outside.' },
      { name: 'Remember', say: 'Where the notes live, and that I like short summaries with the open questions first.' },
      { name: 'Plan', say: 'Find the files, read them, write the summary, show it.' },
      { name: 'Check the rules', say: 'Reading my own notes is allowed. No approval is needed.' },
      { name: 'The gate', say: 'Open. Reading and thinking pass through.' },
      { name: 'Act', say: 'It reads the files and writes the summary.' },
      { name: 'Keep the evidence', say: 'Which files were read, and what was written from them.' },
    ],
    end: 'Done without a question, because nothing outside was touched.',
  },
  {
    ask: 'Send the report to the client',
    brief: 'It stops, shows me the draft, and waits for a yes.',
    steps: [
      { name: 'Hear it', say: 'By text or by voice. Every way in leads to the same place.' },
      { name: 'Understand it', say: 'One file, one person, by email. Once it is sent it cannot be unsent.' },
      { name: 'Remember', say: 'Which report, which client, and how the last message to them was written.' },
      { name: 'Plan', say: 'Draft the message, attach the file, stop before sending.' },
      { name: 'Check the rules', say: 'A message to someone else has consequences. The rules ask for a person.' },
      { name: 'The gate', say: 'It shows the draft, the address and the file, and waits. This is the last step before anything happens.', at: 'gate' },
      { name: 'Act', say: 'The message goes out, exactly as shown.' },
      { name: 'Keep the evidence', say: 'What was sent, to whom, when, and who said yes.' },
    ],
    end: 'Sent, because a person looked at it and agreed.',
    declined: 'Not sent. The draft stays, the no is recorded, and the next plan will know about it.',
  },
  {
    ask: 'Pay this invoice',
    brief: 'Never. That ability does not exist.',
    steps: [
      { name: 'Hear it', say: 'By text or by voice. Every way in leads to the same place.' },
      { name: 'Understand it', say: 'Money would leave an account.' },
      { name: 'Remember', say: 'The invoice, and whether something like it was paid before.' },
      { name: 'Plan', say: 'Prepare what I need to pay it myself: the amount, the reference, the due date.' },
      { name: 'Check the rules', say: 'Payments are ruled out. Not risky, not discouraged: there is no way to do it.', at: 'stop' },
      { name: 'The gate', say: 'Never reached. No approval can open a door that was not built.' },
      { name: 'Act', say: 'Nothing is done.' },
      { name: 'Keep the evidence', say: 'That it was asked, and that it was refused.' },
    ],
    end: 'Refused. The details are ready for a person to use, and the hand stays human.',
  },
]
