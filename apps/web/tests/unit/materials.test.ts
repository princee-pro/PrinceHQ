import { describe, expect, it } from 'vitest'

import { authorName, citationBibtex, citationText } from '@/content/cite'
import { downloadPath, fileSize, fileType, mayDownload } from '@/content/materials'
import { siteUrl } from '@/content/site-url'

const SHA = 'a'.repeat(64)
const YES = { offerDownload: true, checkedPrivacy: true, checkedLicence: true, checkedPublication: true, checkedSha256: SHA }

describe('whether a file may be downloaded (ADR-0024)', () => {
  it('needs the switch, all three checks and the very file that was checked', () => {
    expect(mayDownload(YES, SHA)).toBe(true)
    for (const name of ['offerDownload', 'checkedPrivacy', 'checkedLicence', 'checkedPublication']) {
      expect(mayDownload({ ...YES, [name]: false }, SHA), name).toBe(false)
      expect(mayDownload({ ...YES, [name]: 'true' }, SHA), name).toBe(false)
    }
    for (const sha of ['b'.repeat(64), '', null, undefined, 'a']) expect(mayDownload(YES, sha)).toBe(false)
    expect(mayDownload({ ...YES, checkedSha256: null }, null)).toBe(false)
  })

  it('knows a file by its last extension, and only the kinds it lists', () => {
    expect(fileType('method.IPYNB')?.name).toBe('Jupyter notebook')
    for (const name of ['page.html', 'photo.svg', 'method.pdf.exe', 'notebook', '', 'x.constructor', 'x.__proto__']) expect(fileType(name), name).toBeNull()
  })

  it('writes sizes and addresses a reader can use', () => {
    expect([fileSize(900), fileSize(35_733), fileSize(1_250_000)]).toEqual(['900 bytes', '36 KB', '1.3 MB'])
    expect(downloadPath('a b')).toBe('/downloads/a%20b')
  })
})

describe('a citation (ADR-0024)', () => {
  const parts = { author: 'Demo Middle Owner', year: 2025, title: 'Method & 50% of it', version: 'Edition 0.1', kind: 'Research notebook', site: 'PrinceHQ', url: 'https://example.com/projects/x' }

  it('puts the family name first', () => {
    expect([authorName('Demo Middle Owner'), authorName('Demo'), authorName('  Demo   Owner ')]).toEqual(['Owner, D. M.', 'Demo', 'Owner, D.'])
  })

  it('reads as one line, and as BibTeX that compiles', () => {
    expect(citationText(parts)).toBe('Owner, D. M. (2025). Method & 50% of it (Edition 0.1) [Research notebook]. PrinceHQ. https://example.com/projects/x')
    const entry = citationBibtex(parts)
    expect(entry).toContain('@misc{owner2025method,')
    expect(entry).toContain('title = {Method \\& 50\\% of it},')
    expect(entry).toContain('url = {https://example.com/projects/x}')
    expect(citationBibtex({ ...parts, title: 'A \\input{x} #1_a' })).toContain('title = {A inputx \\#1\\_a},')
  })
})

describe('the address of the site', () => {
  it('is only ever an https origin, or nothing', () => {
    expect(siteUrl({ SITE_URL: 'https://example.com/some/path' })).toBe('https://example.com')
    for (const value of [undefined, '', 'example.com', 'http://example.com', 'javascript:alert(1)']) expect(siteUrl({ SITE_URL: value })).toBeNull()
  })
})
