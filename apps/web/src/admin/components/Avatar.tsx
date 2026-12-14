import type { ServerProps } from 'payload'

// The account avatar (P2-03 section 1.1): a local monogram instead of
// Payload's default Gravatar image, which the admin CSP blocks (img-src
// 'self'). No external image host is ever contacted.
export function Avatar({ user }: Pick<ServerProps, 'user'>) {
  const email = typeof user?.email === 'string' ? user.email : ''
  const letter = email.match(/\p{L}|\p{N}/u)?.[0]?.toUpperCase() ?? '·'
  return (
    <span className="phq-avatar" aria-hidden="true">
      {letter}
    </span>
  )
}
