type Entry = {
  label: string
  description: string
  badge?: string
  tone?: 'ready' | 'gate'
}

type Panel = {
  id: string
  title: string
  caption: string
  entries: readonly Entry[]
  notes?: readonly string[]
}

export const consoleData = {
  title: 'AXIIS Signal Console',
  reconstructionLabel: 'Interface study: a reconstruction for illustration, not a screenshot.',
  navigationLabel: 'Signal Console sections',
}

export const overview: Panel = {
  id: 'overview',
  title: 'Overview',
  caption: 'Illustrative states show how the console surfaces the condition of each module.',
  notes: [
    'AXIIS is a sovereign personal AI system. It plans, remembers and acts across one person’s devices under governed autonomy.',
    'The project began as Jarvis AI, conceived as a personal autonomous intelligence operating system. It was renamed Axis and then AXIIS.',
  ],
  entries: [
    { label: 'Brain', description: 'Plans and coordinates work.', badge: 'Ready', tone: 'ready' },
    { label: 'LLM Advisory', description: 'Supplies model advice to the Brain.', badge: 'Available', tone: 'ready' },
    { label: 'Governance Engine', description: 'Applies rules and approval gates.', badge: 'Gate active', tone: 'gate' },
    { label: 'Adaptive Intelligence', description: 'Informs planning from prior context.', badge: 'Standby' },
    { label: 'Stabilization Engine', description: 'Oversees operating stability.', badge: 'Monitoring', tone: 'ready' },
    { label: 'Security Engine', description: 'Checks requests against security boundaries.', badge: 'Checking', tone: 'ready' },
    { label: 'Persistence Layer', description: 'Retains memory and action records.', badge: 'Available', tone: 'ready' },
    { label: 'Mobile and Dashboard Server', description: 'Supports access and monitoring across devices.', badge: 'Available', tone: 'ready' },
    { label: 'Integration Layer', description: 'Uses supported interfaces for external operations.', badge: 'Standby' },
  ],
}

export const panels: readonly Panel[] = [
  overview,
  {
    id: 'goals',
    title: 'Goals',
    caption: 'The goals panel connects planning to the outcome and deadline the owner can monitor.',
    entries: [
      { label: 'Manage correspondence', description: 'Triage email and prepare drafts for review.' },
      { label: 'Track commitments', description: 'Organise reminders and calendar commitments, with alerts as deadlines approach.' },
      { label: 'Carry work across devices', description: 'Continue tasks and transfer files between computer, phone and tablet through supported interfaces.' },
    ],
  },
  {
    id: 'approvals',
    title: 'Approvals',
    caption: 'A sensitive operation stays pending until the owner explicitly approves it. The gate applies to execution.',
    entries: [
      { label: 'Send drafted reply to a recruiter', description: 'The proposed email is ready for the owner to review.', badge: 'Awaiting approval', tone: 'gate' },
      { label: 'Send a calendar invitation', description: 'The owner reviews the proposed invitation before it is sent.', badge: 'Awaiting approval', tone: 'gate' },
    ],
  },
  {
    id: 'memory',
    title: 'Memory',
    caption: 'Persistent memory carries approved context from one conversation to the next.',
    entries: [
      { label: 'Conversation context', description: 'Use relevant earlier context to continue a conversation.' },
      { label: 'Commitments', description: 'Retain deadlines and reminders for later follow-up.' },
    ],
  },
  {
    id: 'actions-log',
    title: 'Actions log',
    caption: 'These example entries illustrate traceability and how risk determines whether an action can proceed.',
    entries: [
      { label: 'Summarised an upcoming commitment', description: 'Completed within the permitted scope.', badge: 'Low risk', tone: 'ready' },
      { label: 'Proposed sending a drafted reply', description: 'Recorded as pending at the approval gate.', badge: 'Elevated risk', tone: 'gate' },
      { label: 'Declined a payment request', description: 'Recorded as refused under the payment rule.', badge: 'Prohibited' },
    ],
  },
  {
    id: 'integrations',
    title: 'Integrations',
    caption: 'The integration boundary governs how the system invokes device capabilities and external services.',
    entries: [
      { label: 'Device access', description: 'Cross-device operation and file transfer rely on OS-supported interfaces.' },
      { label: 'Application and persistence', description: 'Python and FastAPI provide the back end. PostgreSQL provides persistence.' },
      { label: 'Model priority chain', description: 'Model advice uses a priority chain across providers, with fallbacks.' },
    ],
  },
  {
    id: 'governance',
    title: 'Governance',
    caption: 'The rule register defines the limits on autonomous decisions and the approvals required for risky actions.',
    entries: [
      { label: 'Payments', description: 'Payment execution is prohibited.' },
      { label: 'Credentials', description: 'Credential entry is prohibited.' },
      { label: 'Destructive actions', description: 'Destructive actions are prohibited.' },
      { label: 'External checks', description: 'CAPTCHA and applicant-tracking controls must be respected.' },
      { label: 'Device access', description: 'Device authentication is mandatory. Privilege escalation is prohibited.' },
      { label: 'System interfaces', description: 'Use only OS-supported interfaces.' },
      { label: 'Action records', description: 'Log every action.' },
      { label: 'Sensitive operations', description: 'Require explicit approval for every risky action.' },
    ],
  },
]
