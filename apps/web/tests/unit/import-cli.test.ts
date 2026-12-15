import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const { getPayload, importContentPackage, destroy } = vi.hoisted(() => ({
  getPayload: vi.fn(),
  importContentPackage: vi.fn(),
  destroy: vi.fn(),
}))

vi.mock('@payload-config', () => ({ default: {} }))
vi.mock('payload', () => ({ getPayload }))
vi.mock('@/import/content-package', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/import/content-package')>()),
  importContentPackage,
  formatReport: () => 'Import report',
}))

const originalArgv = process.argv
const marker = 'cli-value-marker'

beforeEach(() => {
  vi.resetModules()
  vi.resetAllMocks()
  getPayload.mockResolvedValue({ destroy })
  vi.spyOn(process, 'exit').mockImplementation(() => undefined as never)
  vi.spyOn(console, 'log').mockImplementation(() => {})
  vi.spyOn(console, 'error').mockImplementation(() => {})
  process.argv = ['node', 'import-content', 'synthetic-package']
})

afterEach(() => {
  process.argv = originalArgv
  vi.restoreAllMocks()
})

describe('the import CLI boundary', () => {
  it.each([
    ['initialization', getPayload, 'IMPORT_FAILED'],
    ['writes', importContentPackage, 'IMPORT_FAILED'],
    ['cleanup', destroy, 'IMPORT_CLEANUP_FAILED'],
  ] as const)('uses a fixed error code for unexpected %s errors', async (_stage, operation, code) => {
    operation.mockRejectedValueOnce(new Error(marker))
    await import('../../scripts/import-content')
    expect(console.error).toHaveBeenCalledExactlyOnceWith(code)
    expect(JSON.stringify(vi.mocked(console.error).mock.calls)).not.toContain(marker)
    expect(process.exit).toHaveBeenCalledExactlyOnceWith(1)
  })

  it('refuses an unknown flag without printing it or opening Payload', async () => {
    process.argv.push(`--${marker}`)
    await import('../../scripts/import-content')
    expect(console.error).toHaveBeenCalledExactlyOnceWith(expect.stringMatching(/^USAGE_INVALID/))
    expect(JSON.stringify(vi.mocked(console.error).mock.calls)).not.toContain(marker)
    expect(getPayload).not.toHaveBeenCalled()
    expect(process.exit).toHaveBeenCalledExactlyOnceWith(2)
  })
})
