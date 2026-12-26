import type { PreviewSummary } from '@/server/public-data'

import styles from './preview-bar.module.css'

const REVIEW = '/admin/publishing'
const LEAVE = '/api/preview/leave'

/**
 * Told apart at a glance from the visitors' page (ADR-0022): what is being
 * looked at, what waits to be published, and the way out. Rendered only in
 * the owner's preview.
 */
export function PreviewBar({ summary }: { summary: PreviewSummary }) {
  const { edit, waiting } = summary
  return (
    <aside className={styles.bar} aria-label="Preview" data-preview-bar="">
      <p className={styles.says}>
        <strong>Preview.</strong> Only you see this. Every saved change is shown as if it were published.
      </p>
      <div className={styles.actions}>
        {waiting.length > 0 ? (
          <details className={styles.waiting}>
            <summary>
              {waiting.length} {waiting.length === 1 ? 'change waits' : 'changes wait'}
            </summary>
            <ul>
              {waiting.map((item) => (
                <li key={item.href}>
                  <a href={item.href}>{item.title}</a>
                  <span>
                    {item.label}
                    {item.isPrivate ? ', private: stays hidden after publishing' : ''}
                  </span>
                </li>
              ))}
            </ul>
          </details>
        ) : (
          <span className={styles.none}>Nothing waits to be published</span>
        )}
        {edit ? <a href={edit.href}>Edit {edit.title}</a> : null}
        {/* Plain links: both leave the public site, and the cookie has to change with a full page load. */}
        {/* eslint-disable @next/next/no-html-link-for-pages */}
        <a href={REVIEW}>Publish</a>
        <a href={LEAVE}>Leave preview</a>
        {/* eslint-enable @next/next/no-html-link-for-pages */}
      </div>
    </aside>
  )
}
