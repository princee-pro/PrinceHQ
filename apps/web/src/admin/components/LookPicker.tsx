'use client'

import { useField } from '@payloadcms/ui'
import type { TextFieldClientProps } from 'payload'

import { LOOKS } from '@/content/looks'

// Four small drawings of a page: where the heading of this part stands, and on
// which ground (ADR-0040).

const Drawing = ({ look }: { look: string }) => {
  const [across, apart] = [look.includes('across'), look.includes('apart')]
  return (
    <svg viewBox="0 0 88 56" width="88" height="56" aria-hidden="true" focusable="false">
      <rect className="page" x="0.5" y="0.5" width="87" height="55" rx="3" />
      {apart ? <rect className="ground" x="1" y="10" width="86" height="36" /> : null}
      <g className={apart ? 'on-ground' : undefined}>
        <rect className="heading" x="10" y="17" width={across ? 30 : 18} height="4" />
        {(across ? [10, 34, 58] : [36]).map((x) => (
          <g key={x} className="lines">
            {(across ? [27, 32, 37] : [17, 23, 29, 35]).map((y) => (
              <rect key={y} x={x} y={y} width={across ? 19 : 42} height="1.6" />
            ))}
          </g>
        ))}
      </g>
    </svg>
  )
}

export function LookPicker({ path }: TextFieldClientProps) {
  const { value, setValue } = useField<string | null>({ path })
  const chosen = LOOKS.find((look) => look.value === (value ?? '')) ?? LOOKS[0]
  return (
    <fieldset className="field-type phq-looks">
      <legend>How it stands on the page</legend>
      <div>
        {LOOKS.map((look) => (
          <label key={look.value} data-on={look === chosen || undefined}>
            <input type="radio" name={path} value={look.value} checked={look === chosen} onChange={() => setValue(look.value || null)} />
            <Drawing look={look.value} />
            <span>{look.label}</span>
          </label>
        ))}
      </div>
      <p className="field-description">{chosen.says}</p>
    </fieldset>
  )
}
