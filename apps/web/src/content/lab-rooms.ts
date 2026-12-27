import type { LabRoom } from '@/drawing/rooms'
import type { Standing } from '@/drawing/scene'

// The six rooms of FX Intelligence Lab on the homepage (ADR-0049), while the
// owner has not written its parts in the Control Room. How far each one is
// follows docs of the project itself: what runs there runs on synthetic data.

export const ROOMS_OF_THE_LAB: readonly { room: LabRoom; name: string; standing: Standing }[] = [
  { room: 'quotes', name: 'Quotes come in', standing: 'building' },
  { room: 'clocks', name: 'Two clocks', standing: 'runs' },
  { room: 'bars', name: 'Bars', standing: 'runs' },
  { room: 'engine', name: 'The engine', standing: 'building' },
  { room: 'statistics', name: 'The statistics', standing: 'building' },
  { room: 'registry', name: 'The registry', standing: 'runs' },
]
