export const architecture = {
  title: 'AXIIS module architecture',
  caption: 'A request enters through an interface and reaches the Brain. Any external action proceeds through the approval gate before reaching the Integration Layer.',
  alternative: 'Text alternative: layers, modules and directed connections',
  connectionsTitle: 'Directed connections',
  outsideTitle: 'Outside the system boundary',
  edgePreposition: ' to ',
}

export const nodes = {
  chat: { label: 'Chat', x: 140, y: 55 },
  dashboard: { label: 'Dashboard', x: 400, y: 55 },
  mobile: { label: 'Mobile', x: 660, y: 55 },
  advisory: { label: 'LLM Advisory', x: 140, y: 181 },
  brain: { label: 'Brain', x: 400, y: 181 },
  adaptive: { label: 'Adaptive Intelligence', x: 660, y: 181 },
  security: { label: 'Security Engine', x: 140, y: 322 },
  governance: { label: 'Governance Engine', x: 400, y: 322 },
  stabilization: { label: 'Stabilization Engine', x: 660, y: 322 },
  approval: { label: 'Approval gate', x: 400, y: 414 },
  persistence: { label: 'Persistence Layer', x: 140, y: 550 },
  integration: { label: 'Integration Layer', x: 400, y: 550 },
  external: { label: 'External action', x: 400, y: 636 },
}

type NodeId = keyof typeof nodes

export const layers: readonly {
  name: string
  y: number
  height: number
  members: readonly NodeId[]
}[] = [
  { name: 'Interfaces', y: 2, height: 124, members: ['chat', 'dashboard', 'mobile'] },
  { name: 'Cognition', y: 132, height: 113, members: ['advisory', 'brain', 'adaptive'] },
  { name: 'Control', y: 251, height: 234, members: ['security', 'governance', 'stabilization', 'approval'] },
  { name: 'Substrate', y: 491, height: 116, members: ['persistence', 'integration'] },
]

// Paths start at a source node boundary and finish just short of the destination.
// The same connections provide the visible text alternative.
export const edges: readonly { from: NodeId; to: NodeId; path: string }[] = [
  { from: 'chat', to: 'brain', path: 'M140 99 V115 H350 V177' },
  { from: 'dashboard', to: 'brain', path: 'M400 99 V177' },
  { from: 'mobile', to: 'brain', path: 'M660 99 V115 H450 V177' },
  { from: 'brain', to: 'advisory', path: 'M297 203 H247' },
  { from: 'brain', to: 'adaptive', path: 'M503 203 H553' },
  { from: 'brain', to: 'security', path: 'M350 225 V294 H140 V318' },
  { from: 'brain', to: 'governance', path: 'M400 225 V318' },
  { from: 'brain', to: 'stabilization', path: 'M450 225 V294 H660 V318' },
  { from: 'security', to: 'approval', path: 'M140 366 V389 H350 V410' },
  { from: 'governance', to: 'approval', path: 'M400 366 V410' },
  { from: 'stabilization', to: 'approval', path: 'M660 366 V389 H450 V410' },
  { from: 'approval', to: 'persistence', path: 'M350 458 V527 H140 V546' },
  { from: 'approval', to: 'integration', path: 'M400 458 V546' },
  { from: 'integration', to: 'external', path: 'M400 594 V632' },
]

// ---------------------------------------------------------------------------
// The homepage band (S2, docs/design/reference/home.html): what AXIIS is never
// allowed to do, and a simplified line drawing of the modules above, in the
// reference's wording and grouping. Every module names its node, so the
// drawing cannot list a part the exhibit does not have.

export const constraintsTitle = 'What it is never allowed to do'

export const constraints: readonly string[] = [
  'Execute a payment',
  'Type a password or any other credential',
  'Take an action that cannot be undone',
  'Solve a CAPTCHA or slip past an applicant-tracking system',
  'Act on anything risky without an explicit approval',
]

export type OverviewModule = { node: NodeId; name: string; detail: string }
export type OverviewRow =
  | { kind: 'layer'; name: string; tone: 'plain' | 'reasoning' | 'control'; modules: readonly OverviewModule[] }
  | { kind: 'gate'; node: NodeId; name: string; detail: string }

export const overview: {
  caption: string
  label: string
  note: string
  rows: readonly OverviewRow[]
} = {
  caption: 'How the parts fit',
  label: 'Illustration, simplified',
  note: 'Drawn from the AXIIS specification. Not a live view of the system.',
  rows: [
    {
      kind: 'layer',
      name: 'Interfaces',
      tone: 'plain',
      modules: [
        { node: 'dashboard', name: 'Signal Console', detail: 'Dashboard on every device' },
        { node: 'mobile', name: 'Mobile server', detail: 'Phone and tablet' },
        { node: 'integration', name: 'Integration layer', detail: 'Mail, calendar, files' },
      ],
    },
    {
      kind: 'layer',
      name: 'Reasoning',
      tone: 'reasoning',
      modules: [
        { node: 'brain', name: 'Brain', detail: 'Plans and decides' },
        { node: 'advisory', name: 'LLM advisory', detail: 'Model chain with fallbacks' },
        { node: 'adaptive', name: 'Adaptive intelligence', detail: 'Learns my patterns' },
      ],
    },
    { kind: 'gate', node: 'approval', name: 'Approval gate', detail: 'Anything consequential stops here until I approve it.' },
    {
      kind: 'layer',
      name: 'Control',
      tone: 'control',
      modules: [
        { node: 'governance', name: 'Governance engine', detail: 'Rules and limits' },
        { node: 'security', name: 'Security engine', detail: 'Permissions and audit' },
        { node: 'stabilization', name: 'Stabilisation engine', detail: 'Recovery and health' },
      ],
    },
    {
      kind: 'layer',
      name: 'Memory',
      tone: 'plain',
      modules: [{ node: 'persistence', name: 'Persistence layer', detail: 'Every action logged' }],
    },
  ],
}
