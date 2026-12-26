'use client'

import { FieldLabel, SelectInput, useField } from '@payloadcms/ui'
import type { TextFieldClientProps } from 'payload'
import { useEffect, useMemo, useState } from 'react'

// Where a stop of a tour stands (ADR-0038): a page, by its name, and a part of
// it, by its heading. The pages are the ones visitors can find, from the
// index of the search; the parts are read from the page itself. So nothing is
// typed, and nothing can lead to a page that does not exist.

type Place = { label: string; value: string }
let known: Promise<Place[]> | null = null

const pages = (): Promise<Place[]> =>
  (known ??= fetch('/search-index.json')
    .then((answer) => answer.json() as Promise<{ entries: { title: string; url: string; group: string }[] }>)
    .then(({ entries }) => {
      const titles = new Map<string, string>([['/', 'Homepage']])
      for (const { title, url, group } of [...entries.filter((entry) => entry.group === 'actions'), ...entries.filter((entry) => entry.group !== 'actions')]) if (url.startsWith('/') && !url.includes('#')) titles.set(url, title)
      return [...titles].map(([value, title]) => ({ value, label: `${title}  ${value}` })).sort((a, b) => a.value.localeCompare(b.value))
    })
    .catch(() => {
      known = null
      return []
    }))

/** The headings of a page that can be led to: a part of it, or the heading itself. */
async function partsOf(address: string): Promise<Place[]> {
  const html = await (await fetch(address)).text()
  const page = new DOMParser().parseFromString(html, 'text/html')
  return [...page.querySelectorAll('main h2[id], main h3[id], main section[id] h2, main section[id] h3')].flatMap((heading) => {
    const own = heading.id || heading.closest('section[id]')?.id
    if (!own) return []
    const base = own.replace(/-title$/, '')
    return [{ value: page.getElementById(base) ? base : own, label: (heading.textContent ?? '').replace(/\s*#\s*$/, '').trim() }]
  }).filter((part, index, all) => part.label !== '' && all.findIndex((other) => other.value === part.value) === index)
}

export function StopField({ path, field }: TextFieldClientProps) {
  const { value: address, setValue: setAddress, errorMessage, showError } = useField<string>({ path })
  const partPath = path.replace(/address$/, 'part')
  const { value: part, setValue: setPart } = useField<string>({ path: partPath })
  const [places, setPlaces] = useState<Place[]>([])
  const [found, setFound] = useState<{ address: string; parts: Place[] } | null>(null)

  useEffect(() => {
    let here = true
    void pages().then((list) => here && setPlaces(list))
    return () => {
      here = false
    }
  }, [])
  useEffect(() => {
    if (!address) return
    let here = true
    partsOf(address).then(
      (parts) => here && setFound({ address, parts }),
      () => here && setFound({ address, parts: [] }),
    )
    return () => {
      here = false
    }
  }, [address])

  const parts = useMemo(() => (found && found.address === address ? found.parts : []), [found, address])
  const gone = Boolean(address) && places.length > 0 && !places.some((place) => place.value === address)
  const chosen = (option: unknown): string | null => (option && typeof option === 'object' && !Array.isArray(option) ? String((option as Place).value) : null)

  return (
    <div className="field-type phq-stop">
      <div>
        <FieldLabel label={field.label} required={field.required} path={path} />
        <SelectInput
          path={path}
          name={path}
          hasMany={false}
          options={address && gone ? [{ value: address, label: address }, ...places] : places}
          value={address ?? ''}
          showError={showError}
          onChange={(option) => {
            setAddress(chosen(option))
            setPart(null)
          }}
        />
        {showError && errorMessage ? <p className="field-description">{errorMessage}</p> : null}
        {gone ? <p className="field-description phq-stop__gone">Visitors cannot open this page now, so the tour leaves this stop out.</p> : null}
      </div>
      <div>
        <FieldLabel label="The part of the page" path={partPath} />
        <SelectInput path={partPath} name={partPath} hasMany={false} options={part && !parts.some((option) => option.value === part) ? [{ value: part, label: part }, ...parts] : parts} value={part ?? ''} onChange={(option) => setPart(chosen(option))} />
        <p className="field-description">Empty: the page from its top.</p>
      </div>
    </div>
  )
}
