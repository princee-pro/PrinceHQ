import 'server-only'

import type { ComponentType } from 'react'

import { AxiisArchitecture } from './axiis-architecture/AxiisArchitecture'
import { AxiisConsole } from './axiis-console/AxiisConsole'
import { FxilPipeline } from './fxil-pipeline/FxilPipeline'
import { PrincehqLedger } from './princehq-ledger/PrincehqLedger'

const exhibits = new Map<string, ComponentType>([
  ['axiis-console', AxiisConsole],
  ['axiis-architecture', AxiisArchitecture],
  ['fxil-pipeline', FxilPipeline],
  ['princehq-ledger', PrincehqLedger],
])

export const EXHIBIT_KEYS: readonly string[] = [...exhibits.keys()]

export function getExhibit(key: string): ComponentType | null {
  return exhibits.get(key) ?? null
}
