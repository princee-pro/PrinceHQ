import styles from './comfort.module.css'

const SETTINGS = [
  { name: 'text', legend: 'Text size', options: [['', 'Normal'], ['large', 'Larger'], ['largest', 'Largest']] },
  { name: 'lines', legend: 'Lines', options: [['', 'Normal'], ['wide', 'Wider']] },
  { name: 'contrast', legend: 'Contrast', options: [['', 'Normal'], ['more', 'Stronger']] },
  { name: 'motion', legend: 'Movement', options: [['', 'Normal'], ['none', 'None']] },
] as const

/** Opens the panel. Hidden until the enhancement layer runs, because it can do nothing without it. */
export function ComfortButton({ className }: { className?: string }) {
  return (
    <button type="button" className={className} data-comfort-open="" hidden>
      Reading comfort
    </button>
  )
}

/** The visitor's own settings for reading (S7-D, ADR-0028). Markup only: comfort.js opens it, applies it and keeps it. */
export function ReadingComfort() {
  return (
    <dialog className={styles.panel} data-comfort="" data-surface="white" aria-labelledby="comfort-title" data-print="hide">
      <form method="dialog">
        <h2 id="comfort-title">Reading comfort</h2>
        <p>The page changes as you choose. This browser remembers it, and nobody else is told.</p>
        {SETTINGS.map((setting) => (
          <fieldset key={setting.name}>
            <legend>{setting.legend}</legend>
            <div>
              {setting.options.map(([value, label], index) => (
                <label key={value}>
                  <input type="radio" name={setting.name} value={value} defaultChecked={index === 0} />
                  <span>{label}</span>
                </label>
              ))}
            </div>
          </fieldset>
        ))}
        <div className={styles.actions}>
          <button type="submit">Done</button>
          <button type="reset">As it was designed</button>
        </div>
      </form>
    </dialog>
  )
}
