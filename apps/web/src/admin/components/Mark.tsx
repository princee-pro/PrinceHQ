// The PrinceHQ mark for the Control Room (P2-03 section 1.1): typographic,
// in the Strata style, with no image files. Server components; their styles
// are in src/app/(payload)/custom.scss.

/** The login page (and the other minimal pages): the mark and one quiet line. */
export function Logo() {
  return (
    <div className="phq-mark phq-mark--logo">
      <p className="phq-mark__word">
        <span className="phq-mark__serif">Prince</span>
        <span className="phq-mark__mono">HQ</span>
      </p>
      <span className="phq-mark__rule" aria-hidden="true" />
      <p className="phq-mark__line">Control Room · Private</p>
    </div>
  )
}

/** The small mark at the top of every admin page. */
export function Icon() {
  return (
    <span className="phq-mark phq-mark--icon" aria-hidden="true">
      <span className="phq-mark__serif">P</span>
    </span>
  )
}
