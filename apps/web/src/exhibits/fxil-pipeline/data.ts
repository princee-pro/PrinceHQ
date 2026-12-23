export const pipeline = {
  title: 'FX Intelligence Lab',
  introduction: 'A staged research programme into currency markets. The evaluation accompanies every published result.',
  status: 'In active development. Every data set used so far is synthetic.',
  stagesLabel: 'Research stages',
  // S2: the homepage band.
  railLabel: 'The road to a second launch',
  rule: 'No result is published here until it has been qualified.',
  evaluation: {
    title: 'Evaluation discipline',
    rules: [
      { title: 'Data provenance', detail: 'Record where observations came from and the rights under which they can be used.' },
      { title: 'Point-in-time correctness', detail: 'Use only information available at the time being evaluated.' },
      { title: 'Protected test sets', detail: 'Reserve test observations for evaluation after training and validation.' },
      { title: 'Evaluation with every figure', detail: 'Publish a figure only when its evaluation is available alongside it.' },
    ],
  },
}

export const stages = [
  {
    code: 'A',
    // S2: the homepage rail's short wording (docs/design/reference/home.html).
    name: 'Research workspace',
    subtitle: 'Run, revisit and reproduce experiments',
    title: 'Everyday research workspace',
    status: 'partial',
    description: 'The workspace records experiment history and reproducibility summaries. Scheduling and recovery remain to be demonstrated.',
  },
  {
    code: 'B',
    name: 'Verified historical data',
    subtitle: 'Provenance, bid and ask quality, rights',
    title: 'Genuine historical FX research',
    status: 'open',
    description: 'Establish permitted usage, bid and ask quality, and provenance for historical data sources. Use point-in-time observations and economic and central-bank information.',
  },
  {
    code: 'C',
    name: 'Defensible evaluation',
    subtitle: 'Costs, fills and protected test periods',
    title: 'Scientifically defensible trading research',
    status: 'open',
    description: 'Choose and model an execution architecture. Reconcile orders, fills and costs independently, and protect the separation of training, validation and test data. This is the stage that separates attractive numbers from defensible conclusions.',
  },
  {
    code: 'D',
    name: 'AI research agents',
    subtitle: 'Forecasting, regimes, critical review',
    title: 'AI research intelligence',
    status: 'foundations exist',
    description: 'The foundations cover feature research, machine-learning forecasting experiments, news and regime research, critical-review agents, drift monitoring, and decision reports that can explicitly refuse a conclusion. Prediction quality rests on evaluation regardless of how many agents participate.',
  },
  {
    code: 'E',
    name: 'Continuous research',
    subtitle: 'Scheduled runs and forward shadow decisions',
    title: 'Controlled ongoing research',
    status: 'planned',
    description: 'Schedule experiments on permitted data and protect the evaluation of new observations. Shadow decisions would place no broker orders and remain unauthorised.',
  },
  {
    code: 'F',
    name: 'Release readiness',
    subtitle: 'Recovery, monitoring, independent acceptance',
    title: 'Operational release readiness',
    status: 'planned',
    description: 'Demonstrate reliable installation, data rights and traceability, reproducible findings with stated limitations, and safe operation. Require independent engineering and scientific acceptance.',
  },
  {
    code: 'G',
    name: 'Paper, demo and real trading',
    subtitle: 'Each behind a separate approval',
    title: 'Paper, demo and possible live trading',
    status: 'gated',
    description: 'Read-only shadow evaluation, demo integration and funded execution each require a separate approval.',
  },
] as const

/**
 * How the homepage rail names each stage's status (S2). A stage with work
 * already standing is lit in brass; the last stage is a gate, not a step.
 */
export const STAGE_STATUS: Record<(typeof stages)[number]['status'], { label: string; tone: 'on' | 'plain' | 'gate' }> = {
  partial: { label: 'Partly built', tone: 'on' },
  open: { label: 'Open', tone: 'plain' },
  'foundations exist': { label: 'Foundations exist', tone: 'on' },
  planned: { label: 'Planned', tone: 'plain' },
  gated: { label: 'Not authorised', tone: 'gate' },
}
