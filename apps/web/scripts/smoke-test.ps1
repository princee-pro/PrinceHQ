<#
.SYNOPSIS
  P1-01 smoke test of a running production server.

.DESCRIPTION
  First, in one PowerShell window at the repository root:
    pnpm build
    pnpm start
  Then, in a second PowerShell window at the repository root:
    pwsh -NoProfile -File apps/web/scripts/smoke-test.ps1

  Checks status codes, the host boundary (ADR-0008 R4), the security headers
  (task K) and, with the default -Seed switch, that the synthetic private and
  draft records from `pnpm seed` do not appear on public pages.
  Exit code 0 when every check passes, 1 otherwise.
#>
param(
  [string]$BaseUrl = 'http://localhost:3000',
  [string]$Slug = 'demo-public-flagship',
  [switch]$NoSeedChecks
)
$ErrorActionPreference = 'Stop'
$script:failures = 0

function Get-Response([string]$Path, [string]$HostHeader = 'localhost:3000', [switch]$Follow) {
  $headerFile = New-TemporaryFile
  $bodyFile = New-TemporaryFile
  $curlArgs = @('-s', '--path-as-is', '--max-time', '60', '-H', "Host: $HostHeader",
    '-D', $headerFile.FullName, '-o', $bodyFile.FullName, '-w', '%{http_code}')
  if ($Follow) { $curlArgs += @('-L', '--max-redirs', '5') }
  try {
    $code = & curl.exe @curlArgs "$BaseUrl$Path"
    $headers = @{}
    foreach ($line in Get-Content $headerFile) {
      if ($line -match '^([A-Za-z0-9-]+):\s*(.*)$') { $headers[$Matches[1].ToLowerInvariant()] = $Matches[2] }
    }
    [pscustomobject]@{ Status = [int]$code; Headers = $headers; Body = (Get-Content $bodyFile -Raw -Encoding utf8) ?? '' }
  }
  finally {
    Remove-Item $headerFile, $bodyFile
  }
}

function Assert-Check([bool]$Ok, [string]$Name, [string]$Detail = '') {
  if ($Ok) { Write-Output "PASS  $Name" }
  else { Write-Output "FAIL  $Name $Detail"; $script:failures++ }
}

# Public pages.
foreach ($path in @('/', '/record', "/work/$Slug")) {
  $r = Get-Response $path
  Assert-Check ($r.Status -eq 200) "GET $path -> 200" "(got $($r.Status))"
}

# Admin on an admin host: the page or a redirect to login or first-user creation.
$r = Get-Response '/admin'
Assert-Check ($r.Status -eq 200 -or ($r.Status -ge 300 -and $r.Status -lt 400)) 'GET /admin (Host localhost:3000) -> 200 or 3xx' "(got $($r.Status))"
Assert-Check ($r.Headers['content-security-policy'] -match "script-src 'self' 'nonce-[^']+' 'strict-dynamic'") 'admin CSP carries a per-request nonce'
Assert-Check ($r.Headers['cache-control'] -match 'no-store') 'admin response is no-store'

# Host boundary: a public host gets 404 for /admin and /api, whatever the spelling.
# Redirects are followed: Next.js answers //admin with its own 308 to /admin
# before the proxy runs, and that target must then be 404.
foreach ($path in @('/admin', '/admin/login', '/api/users', '/api/projects', '/%61dmin', '//admin', '//api/users', '/ADMIN', '/%2Fapi/users', '/api%2Fusers')) {
  $r = Get-Response $path 'public.example' -Follow
  Assert-Check ($r.Status -eq 404) "GET $path (Host public.example) -> 404 after redirects" "(got $($r.Status))"
}

# Security headers on the home page (task K).
$homePage = Get-Response '/'
$csp = $homePage.Headers['content-security-policy']
Assert-Check ($homePage.Headers['x-content-type-options'] -eq 'nosniff') 'X-Content-Type-Options: nosniff'
Assert-Check ($homePage.Headers['referrer-policy'] -eq 'strict-origin-when-cross-origin') 'Referrer-Policy: strict-origin-when-cross-origin'
Assert-Check ($homePage.Headers['permissions-policy'] -match 'camera=\(\)' -and $homePage.Headers['permissions-policy'] -match 'microphone=\(\)' -and $homePage.Headers['permissions-policy'] -match 'geolocation=\(\)') 'Permissions-Policy denies camera, microphone, geolocation'
Assert-Check ($homePage.Headers['x-frame-options'] -eq 'DENY') 'X-Frame-Options: DENY'
Assert-Check ($csp -match "frame-ancestors 'none'") "CSP frame-ancestors 'none'"
Assert-Check ($csp -match "script-src 'self'" -and $csp -notmatch 'unsafe-inline' -and $csp -notmatch 'unsafe-eval') "public CSP: script-src 'self', no unsafe-inline or unsafe-eval"
Assert-Check (-not $homePage.Headers.ContainsKey('x-powered-by')) 'no X-Powered-By header'

if (-not $NoSeedChecks) {
  # Records from `pnpm seed` that must never be public.
  foreach ($path in @('/work/demo-private-flagship', '/work/demo-draft')) {
    $r = Get-Response $path
    Assert-Check ($r.Status -eq 404) "GET $path (private or draft) -> 404" "(got $($r.Status))"
  }
  $pages = @{
    '/'                                = @('Demo Private Flagship', 'Demo Draft')
    '/record'                          = @('Demo Course Two', 'DEMO-HIDDEN-ID')
    '/work/demo-linked-private-skill'  = @('Demo Private Skill', 'Confidential Client')
    "/work/$Slug"                      = @('Synthetic internal note', 'Synthetic: no source')
  }
  foreach ($path in $pages.Keys) {
    $body = (Get-Response $path).Body
    foreach ($secret in $pages[$path]) {
      Assert-Check (-not $body.Contains($secret)) "GET $path does not contain '$secret'"
    }
  }
}

Write-Output ''
if ($failures -gt 0) { Write-Output "$failures check(s) failed"; exit 1 }
Write-Output 'all checks passed'
