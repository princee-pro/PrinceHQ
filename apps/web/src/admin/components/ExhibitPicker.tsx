'use client'

import { FieldLabel, useField } from '@payloadcms/ui'
import type { TextFieldClientProps } from 'payload'

import { EXHIBIT_CARDS } from '@/content/exhibit-cards'
import { EXHIBIT_NAMES, type ExhibitName } from '@/content/exhibit-names'

/** Chooses an exhibit by its title. The record stores its key, as before. */
export function ExhibitPicker({ path, field }: TextFieldClientProps) {
  const { value, setValue, errorMessage, showError } = useField<string>({ path })
  const card = value ? EXHIBIT_CARDS[value as ExhibitName] : undefined
  return (
    <div className="field-type phq-picker">
      <FieldLabel htmlFor={`field-${path}`} label={field.label} required={field.required} path={path} />
      <select id={`field-${path}`} value={value ?? ''} onChange={(event) => setValue(event.target.value || null)} aria-invalid={showError || undefined}>
        <option value="">Choose one</option>
        {EXHIBIT_NAMES.map((key) => (
          <option key={key} value={key}>
            {EXHIBIT_CARDS[key].title}
          </option>
        ))}
      </select>
      <p className="field-description">{showError ? errorMessage : (card?.lesson ?? 'Exhibits are built in code. Each one has a lesson, and works without a mouse.')}</p>
    </div>
  )
}
