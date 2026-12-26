import { type NextRequest, NextResponse } from 'next/server'

import { publicPolicy } from './content/policy'
import { isSiteHost } from './content/share'
import { siteUrl } from './content/site-url'
import { mayBeFramed, mayPreview, readBoundaryConfig, shouldBlock, withoutDraftCookies } from './server/host-boundary'

// ADR-0008 R4: on a host that is not an admin host, /admin and /api/* answer
// 404 (except PUBLIC_API_ALLOWLIST). ADR-0022: the owner's preview reaches
// pages on an admin host only. ADR-0008 R7: admin responses get a
// per-request nonce policy and are never cached.

// React's development build needs eval; production never gets it.
const DEV_EVAL = process.env.NODE_ENV === 'development' ? " 'unsafe-eval'" : ''

function adminPolicy(nonce: string): string {
  return [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${DEV_EVAL}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' blob: data:",
    "font-src 'self' data:",
    "connect-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join('; ')
}

/**
 * The site has one address (ADR-0032). On any other, the owner's or the one a
 * host gives, every answer asks not to be listed, so a page is never found twice.
 */
export function proxy(request: NextRequest) {
  const response = answer(request)
  if (!isSiteHost(siteUrl(), request.headers.get('host'))) response.headers.set('x-robots-tag', 'noindex')
  return response
}

function answer(request: NextRequest): NextResponse {
  const { pathname } = request.nextUrl
  const host = request.headers.get('host')
  const boundary = readBoundaryConfig()

  if (shouldBlock(host, pathname, boundary)) {
    return new NextResponse('Not Found', {
      status: 404,
      headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' },
    })
  }

  if (pathname === '/admin' || pathname.startsWith('/admin/')) {
    const nonce = btoa(crypto.randomUUID())
    const policy = adminPolicy(nonce)
    const requestHeaders = new Headers(request.headers)
    // Next.js reads the nonce from the content-security-policy header of the
    // request it renders and puts it on its scripts.
    requestHeaders.set('content-security-policy', policy)
    requestHeaders.set('x-nonce', nonce)
    const response = NextResponse.next({ request: { headers: requestHeaders } })
    // Next.js also copies these response headers onto that request, so the
    // response policy must be this same policy: a different one would replace
    // it and the scripts would get no nonce (found in P1-01).
    response.headers.set('content-security-policy', policy)
    response.headers.set('cache-control', 'no-store')
    return response
  }

  // ADR-0022: only a page on an admin host can be a preview. Everything else
  // loses the draft cookie here, before Next.js looks at it.
  if (!mayPreview(host, request.method, pathname, boundary)) {
    const cookie = withoutDraftCookies(request.headers.get('cookie'))
    if (cookie !== null) {
      const requestHeaders = new Headers(request.headers)
      if (cookie === '') requestHeaders.delete('cookie')
      else requestHeaders.set('cookie', cookie)
      return NextResponse.next({ request: { headers: requestHeaders } })
    }
  }

  const response = NextResponse.next()
  if (mayBeFramed(request.headers, request.method, pathname, boundary)) {
    response.headers.set('x-frame-options', 'SAMEORIGIN')
    response.headers.set('content-security-policy', publicPolicy("'self'"))
  }
  return response
}

export const config = {
  // Every path except build assets, so encoded or unusual spellings of
  // /admin and /api still reach the boundary check.
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
}
