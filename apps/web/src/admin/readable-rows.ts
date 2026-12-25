import type { Block, CollectionConfig, Field, GlobalConfig } from 'payload'

// Every list in every form says what its rows hold, instead of "Line 01", and
// starts folded (ADR-0026): a page made of ten parts reads as its own
// contents, and moving one is dragging a line. Applied once to the whole
// configuration, so a new list has it the day it is added.

const TITLE = '/admin/components/RowTitle#RowTitle'
const known = new WeakMap<Block, Block>()

function readableBlock(block: Block): Block {
  const found = known.get(block)
  if (found) return found
  const kind = typeof block.labels?.singular === 'string' ? block.labels.singular : block.slug
  const made: Block = { ...block, fields: readable(block.fields), admin: { ...block.admin, disableBlockName: true, components: { ...block.admin?.components, Label: { path: TITLE, clientProps: { kind } } } } }
  known.set(block, made)
  return made
}

export function readable(fields: Field[]): Field[] {
  return fields.map((field): Field => {
    switch (field.type) {
      case 'array': {
        const kind = typeof field.labels?.singular === 'string' ? field.labels.singular : 'Row'
        return { ...field, fields: readable(field.fields), admin: { initCollapsed: true, ...field.admin, components: { RowLabel: { path: TITLE, clientProps: { kind, quiet: true } }, ...field.admin?.components } } }
      }
      case 'blocks':
        return { ...field, blocks: field.blocks.map(readableBlock), admin: { initCollapsed: true, ...field.admin } }
      case 'tabs':
        return { ...field, tabs: field.tabs.map((tab) => ({ ...tab, fields: readable(tab.fields) })) }
      case 'group':
      case 'row':
      case 'collapsible':
        return { ...field, fields: readable(field.fields) } as Field
      default:
        return field
    }
  })
}

export const readableConfig = <T extends CollectionConfig | GlobalConfig>(config: T): T => ({ ...config, fields: readable(config.fields) })
