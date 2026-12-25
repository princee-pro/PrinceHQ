// When the published content last changed in this process (ADR-0027). The hooks
// write it, src/server/public-data/remembered.ts reads it. On globalThis,
// because Next.js may load a module once per bundle, and all of them have to
// see one moment. No 'server-only' here: the Payload CLI loads the hooks.

const KEY = Symbol.for('princehq.published')
type Holder = { [KEY]?: number }

export const notePublished = (): void => {
  ;(globalThis as Holder)[KEY] = performance.now()
}
export const lastPublished = (): number => (globalThis as Holder)[KEY] ?? 0
