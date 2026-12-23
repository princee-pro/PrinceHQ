<#
.SYNOPSIS
  Smoke test of a running production server (P1-01, extended in P2-01, P2-03 and S1).

.DESCRIPTION
  First, in one PowerShell window at the repository root:
    pnpm build
    pnpm start
  Then, in a second PowerShell window at the repository root (Windows
  PowerShell 5.1 or PowerShell 7):
    powershell -ExecutionPolicy Bypass -File apps/web/scripts/smoke-test.ps1
  For a server on another port, add -BaseUrl, for example
  -BaseUrl http://localhost:3100.
  The file stays ASCII: Windows PowerShell 5.1 reads a script without a BOM
  in the ANSI code page, so other characters are written as [char] codes.

  Checks status codes for every public route, the host boundary (ADR-0008
  R4), the security headers (task K), that pages need no JavaScript (no
  inline event handlers, no javascript: links: nothing hydrates until P1-04,
  so every interaction is a link, a GET form or a POST form), the two
  POST-only contact channels (P2-01
  section 10) and, unless -NoSeedChecks, that the synthetic private and draft
  records and the contact values from `pnpm seed` never appear in a GET
  response. Each POST channel check uses its own client address, so the rate
  limits of a running server are not exhausted for other checks.
  P2-03 (ADR-0013): no page shows a seeded start date, end date or period of
  Education, Experience or Projects, /record has no year bands, and an
  anonymous /admin/review is sent to the login page (or, while no user
  exists, to first-user creation).
  S1 section 8: every link in the header and footer answers 200,
  /enhance/index.js is served as JavaScript, no page carries an inline script
  of its own (only Next.js's runtime and payload), /search-index.json is
  no-store and holds no private seed value, and the homepage's content and
  navigation are in its HTML, so it renders without JavaScript.
  Exit code 0 when every check passes, 1 otherwise.
#>
param(
  [string]$BaseUrl = 'http://localhost:3000',
  [string]$Slug = 'demo-public-flagship',
  [switch]$NoSeedChecks
)
$ErrorActionPreference = 'Stop'
$script:failures = 0

function Get-Response([string]$Path, [string]$HostHeader = 'localhost:3000', [switch]$Follow, [string]$Method = 'GET', [string]$ClientIp = '') {
  $headerFile = New-TemporaryFile
  $bodyFile = New-TemporaryFile
  $curlArgs = @('-s', '--path-as-is', '--max-time', '60', '-H', "Host: $HostHeader",
    '-D', $headerFile.FullName, '-o', $bodyFile.FullName, '-w', '%{http_code}')
  if ($Follow) { $curlArgs += @('-L', '--max-redirs', '5') }
  # An empty body, declared: Windows PowerShell 5.1 drops an empty-string
  # argument to a native program, so `--data ''` would swallow the URL.
  if ($Method -ne 'GET') { $curlArgs += @('-X', $Method, '-H', 'Content-Length: 0') }
  if ($ClientIp) { $curlArgs += @('-H', "X-Forwarded-For: $ClientIp") }
  try {
    $code = & curl.exe @curlArgs "$BaseUrl$Path"
    $headers = @{}
    foreach ($line in Get-Content $headerFile) {
      if ($line -match '^([A-Za-z0-9-]+):\s*(.*)$') { $headers[$Matches[1].ToLowerInvariant()] = $Matches[2] }
    }
    $body = Get-Content $bodyFile -Raw -Encoding utf8
    if ($null -eq $body) { $body = '' }
    [pscustomobject]@{ Status = [int]$code; Headers = $headers; Body = $body }
  }
  finally {
    Remove-Item $headerFile, $bodyFile
  }
}

function Assert-Check([bool]$Ok, [string]$Name, [string]$Detail = '') {
  if ($Ok) { Write-Output "PASS  $Name" }
  else { Write-Output "FAIL  $Name $Detail"; $script:failures++ }
}

# Public pages (P2-01 section 1). Every one must work without client
# JavaScript. Next.js still emits its script tags, which the strict CSP blocks
# (docs/engineering/local-development.md, "Known behaviour"), so the check is
# that no interaction depends on a script: no inline event handlers and no
# javascript: links.
$publicPaths = @('/', '/work', "/work/$Slug", '/collections', '/collections?discipline=research&status=completed',
  '/laboratory', '/laboratory?stage=idea', '/archive', '/record', '/record?lane=work&lane=education',
  '/writing', '/colophon', '/correspondence', '/correspondence?sent=1', '/ask', '/ask?q=demo', '/about', '/cv')
if (-not $NoSeedChecks) {
  $publicPaths += @('/archive/demo-program', '/archive/demo-course-one', '/record/demo-engineer', '/education', '/skills', '/education/demo-degree',
    '/writing/demo-note-one', '/work/demo-flagship-two', '/work/demo-lab-idea', '/work/demo-cabinet-data',
    '/work/demo-lab-experiment', '/education/demo-school', '/record/demo-analyst')
}
$script:pages = @{}
foreach ($path in $publicPaths) {
  $r = Get-Response $path
  $script:pages[$path] = $r.Body
  Assert-Check ($r.Status -eq 200) "GET $path -> 200" "(got $($r.Status))"
  Assert-Check (-not ($r.Body -match '\son[a-z]+="|href="javascript:')) "GET $path needs no JavaScript (no inline handlers, no javascript: links)"
  Assert-Check (([regex]::Matches($r.Body, '<h1[\s>]')).Count -eq 1) "GET $path has exactly one h1"
  # S1 section 8: the app adds no inline script. Next.js's own are its chunk
  # loader and its payload (self.__next_f); their number follows the content.
  $own = @([regex]::Matches($r.Body, '<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)</script>') |
    Where-Object { $_.Groups[1].Value -notmatch '^(\(globalThis\["TURBOPACK"\]|\(?self\.__next_f)' })
  Assert-Check ($own.Count -eq 0) "GET $path has no inline script of its own" "(found $($own.Count))"
}
foreach ($path in @('/work/no-such-exhibit', '/archive/no-such-credential', '/record/no-such-entry', '/writing/no-such-note')) {
  $r = Get-Response $path
  Assert-Check ($r.Status -eq 404) "GET $path -> 404" "(got $($r.Status))"
}

# The CSP allows the WhatsApp redirect as a form target, and nothing else changed (P2-01 section 10).
$formAction = (Get-Response '/correspondence').Headers['content-security-policy']
Assert-Check ($formAction -match "form-action 'self' https://wa\.me(;|$)") "public CSP: form-action 'self' https://wa.me"

# The contact channels answer POST only (P2-01 section 10).
foreach ($path in @('/correspondence/email', '/correspondence/whatsapp')) {
  $r = Get-Response $path
  Assert-Check ($r.Status -eq 405) "GET $path -> 405" "(got $($r.Status))"
}

# Admin on an admin host: the page or a redirect to login or first-user creation.
$r = Get-Response '/admin'
Assert-Check ($r.Status -eq 200 -or ($r.Status -ge 300 -and $r.Status -lt 400)) 'GET /admin (Host localhost:3000) -> 200 or 3xx' "(got $($r.Status))"
Assert-Check ($r.Headers['content-security-policy'] -match "script-src 'self' 'nonce-[^']+' 'strict-dynamic'") 'admin CSP carries a per-request nonce'
Assert-Check ($r.Headers['cache-control'] -match 'no-store') 'admin response is no-store'

# P2-03 section 1.4: Payload does not guard custom admin views, so the review
# queue redirects an anonymous visitor to the login page itself. Like
# Payload's own /admin, the admin page streams, so the redirect arrives either
# as a 3xx with Location or as Next.js's streamed redirect in a 200 body.
$r = Get-Response '/admin/review'
# While no user exists, Payload sends the visitor on to first-user creation instead.
$toLogin = ($r.Status -ge 300 -and $r.Status -lt 400 -and $r.Headers['location'] -match '^(https?://[^/]+)?/admin/(login|create-first-user)') -or
  ($r.Status -eq 200 -and $r.Body -match 'NEXT_REDIRECT;(replace|push);/admin/(login|create-first-user)[?;]')
Assert-Check $toLogin 'GET /admin/review (anonymous) -> redirect to /admin/login or /admin/create-first-user' "(got $($r.Status) $($r.Headers['location']))"
Assert-Check (-not ($r.Body -match 'phq-review|phq-table|Publish as public')) 'GET /admin/review (anonymous) renders no queue'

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

# S1 section 8: every link in the header and the footer answers 200.
$frame = ([regex]::Matches($homePage.Body, '<header[\s\S]*?</header>|<footer[\s\S]*?</footer>') | ForEach-Object { $_.Value }) -join ''
$navPaths = @([regex]::Matches($frame, 'href="(/[^"#?]*)') | ForEach-Object { $_.Groups[1].Value } | Sort-Object -Unique)
Assert-Check ($navPaths.Count -ge 10) 'header and footer carry the site navigation' "(found $($navPaths.Count) links)"
foreach ($path in $navPaths) {
  $r = Get-Response $path
  Assert-Check ($r.Status -eq 200) "navigation link $path -> 200" "(got $($r.Status))"
}

# S1 section 8: the enhancement layer is one external module, served as JavaScript.
$r = Get-Response '/enhance/index.js'
Assert-Check ($r.Status -eq 200) 'GET /enhance/index.js -> 200' "(got $($r.Status))"
Assert-Check ($r.Headers['content-type'] -match '^(application|text)/javascript') 'GET /enhance/index.js is JavaScript' "(got $($r.Headers['content-type']))"
Assert-Check ($homePage.Body -match '<script type="module" src="/enhance/index.js"') 'the homepage loads /enhance/index.js as a module'

# S1 section 8: the homepage renders without JavaScript. Its content and every
# way around are in the HTML: the hero, the flagships, menus as <details>,
# Search as a link to /ask, the footer's anchor back to the content.
foreach ($marker in @('id="main"', 'id="hero-title"', 'id="flagships-title"', 'href="/work/', '<details', 'href="/ask"', 'href="#main"')) {
  Assert-Check ($homePage.Body.Contains($marker)) "GET / renders without JavaScript: has $marker"
}

# S1 section 8 and S1-V finding 1: the search index is fresh on every request.
$searchIndex = Get-Response '/search-index.json'
Assert-Check ($searchIndex.Status -eq 200) 'GET /search-index.json -> 200' "(got $($searchIndex.Status))"
Assert-Check ($searchIndex.Headers['content-type'] -match '^application/json') 'GET /search-index.json is JSON'
Assert-Check ($searchIndex.Headers['cache-control'] -match 'no-store') 'GET /search-index.json is no-store' "(got $($searchIndex.Headers['cache-control']))"
$entries = @(($searchIndex.Body | ConvertFrom-Json).entries)
Assert-Check ($entries.Count -gt 0) 'GET /search-index.json lists entries' "(found $($entries.Count))"
$script:pages['/search-index.json'] = $searchIndex.Body

# The homepage portrait, when shown, comes through the media route as WebP.
$portrait = [regex]::Match($homePage.Body, 'src="(/media/\d+/hero-\d+)"')
if ($portrait.Success) {
  $r = Get-Response $portrait.Groups[1].Value
  Assert-Check ($r.Status -eq 200 -and $r.Headers['content-type'] -eq 'image/webp') "GET $($portrait.Groups[1].Value) -> 200 image/webp" "(got $($r.Status) $($r.Headers['content-type']))"
}

if (-not $NoSeedChecks) {
  # Records from `pnpm seed` that must never be public.
  foreach ($path in @('/work/demo-private-flagship', '/work/demo-draft')) {
    $r = Get-Response $path
    Assert-Check ($r.Status -eq 404) "GET $path (private or draft) -> 404" "(got $($r.Status))"
  }
  foreach ($path in @('/work/demo-private-flagship', '/work/demo-draft', '/writing/demo-private-note')) {
    $r = Get-Response $path
    Assert-Check ($r.Status -eq 404) "GET $path (private or draft) -> 404" "(got $($r.Status))"
  }
  $script:pages['/work/demo-linked-private-skill'] = (Get-Response '/work/demo-linked-private-skill').Body

  # Never in any GET response: the private and draft seed records, the internal
  # fields, the empty-URL profile, and the contact email and WhatsApp number.
  $neverPublic = @('Demo Private Flagship', 'Demo Draft (synthetic)', 'Demo Course Two', 'DEMO-HIDDEN-ID',
    'Demo Private Skill', 'Confidential Client', 'Demo Role (synthetic)', 'Demo Private Note',
    'Synthetic internal note', 'Synthetic private organization', 'Synthetic: no source', 'Empty (synthetic)',
    'curator@example.invalid', '250700000000')
  foreach ($path in $script:pages.Keys) {
    $leaks = @($neverPublic | Where-Object { $script:pages[$path].Contains($_) })
    Assert-Check ($leaks.Count -eq 0) "GET $path contains no private seed value" "(found: $($leaks -join ', '))"
  }

  # ADR-0013: the seed keeps the dates of its education, work and projects, and
  # no page shows them, in words, in a <time> attribute or as an ISO date.
  # (Credential completion dates and note publication dates may appear; none
  # of these strings collides with them.)
  $seededPeriods = @('March 2024', 'May 2023', 'January 2024', 'February 2022', 'November 2022', 'February 2025',
    'September 2022', 'January 2018', 'December 2019', 'January 2023', "2021$([char]0x2013)2022", "2018$([char]0x2013)2019",
    'datetime="2024-03', 'datetime="2023-05', 'datetime="2022-02', 'datetime="2022-09', 'datetime="2018',
    'datetime="2019', 'datetime="2023-01', 'datetime="2021', '2024-03-01', '2023-05-01', '2024-01-01', '2022-02-01',
    '2022-11-01', '2021-01-01', '2025-02-01', '2022-09-01', '2018-01-01', '2019-12-01', '2023-01-01', '2022-01-01',
    'startDate', 'endDate', 'periodPrecision')
  foreach ($path in $script:pages.Keys) {
    $text = $script:pages[$path] -replace '<!-- -->', ''
    $found = @($seededPeriods | Where-Object { $text.Contains($_) })
    Assert-Check ($found.Count -eq 0) "GET $path shows no education, work or project date" "(found: $($found -join ', '))"
  }
  Assert-Check (-not ($script:pages['/record'] -match 'id="y\d{4}"|name="from"|name="to"|zoom')) '/record has no year bands, zoom or from/to selects'
  foreach ($section in @('Education', 'Experience', 'Credentials', 'Projects')) {
    Assert-Check ($script:pages['/record'].Contains(">$section<")) "/record has the $section section"
  }

  # Owner decisions (P2-01 section 10) on the seeded pages.
  # React separates adjacent text pieces with <!-- --> in server HTML; compare the visible text.
  $footer = $script:pages['/'] -replace '<!-- -->', ''
  Assert-Check ($footer -match "$([char]0x00A9) \d{4} Demo Owner \(synthetic\)\. All rights reserved\.") 'footer: (c) <year> <ownerName>. All rights reserved.'
  Assert-Check ($footer.Contains("Example City $([char]0x00B7) UTC+2 (synthetic)")) 'footer: timezone label'
  Assert-Check ($footer.Contains('Demo collaborations (synthetic)')) 'Atrium shows the openTo lines'
  Assert-Check ($script:pages['/correspondence'].Contains('Demo collaborations (synthetic)')) 'Correspondence shows the openTo lines'
  Assert-Check ($script:pages['/correspondence'] -match '<a [^>]*href="https://example\.com/book"[^>]*rel="noopener"') 'booking link has rel="noopener"'
  Assert-Check ($script:pages['/record'].Contains('href="/cv"')) '/record links to /cv'
  Assert-Check ($script:pages['/correspondence'].Contains('href="/cv"')) '/correspondence links to /cv'
  Assert-Check ($script:pages['/cv'].Contains('Print or save as PDF')) '/cv carries the print note'

  # POST /correspondence/email: a small noindex, no-store page with the address.
  $r = Get-Response '/correspondence/email' -Method 'POST' -ClientIp '198.51.100.10'
  Assert-Check ($r.Status -eq 200) 'POST /correspondence/email -> 200' "(got $($r.Status))"
  Assert-Check ($r.Headers['cache-control'] -match 'no-store') 'POST /correspondence/email is no-store'
  Assert-Check ($r.Headers['x-robots-tag'] -match 'noindex' -and $r.Body.Contains('<meta name="robots" content="noindex, nofollow">')) 'POST /correspondence/email is noindex'
  Assert-Check ($r.Body.Contains('href="mailto:curator@example.invalid"')) 'POST /correspondence/email shows a mailto: link'
  Assert-Check (-not ($r.Body -match '<script')) 'POST /correspondence/email has no <script> element'

  # POST /correspondence/whatsapp: a 303 to wa.me.
  $r = Get-Response '/correspondence/whatsapp' -Method 'POST' -ClientIp '198.51.100.11'
  Assert-Check ($r.Status -eq 303) 'POST /correspondence/whatsapp -> 303' "(got $($r.Status))"
  Assert-Check ($r.Headers['location'] -eq 'https://wa.me/250700000000') 'POST /correspondence/whatsapp redirects to wa.me/<digits>'
  Assert-Check ($r.Headers['x-robots-tag'] -match 'noindex' -and $r.Headers['cache-control'] -match 'no-store') 'POST /correspondence/whatsapp is noindex and no-store'

  # Both are rate-limited: 5 attempts per client per 10 minutes.
  foreach ($path in @('/correspondence/email', '/correspondence/whatsapp')) {
    $codes = foreach ($attempt in 1..6) { (Get-Response $path -Method 'POST' -ClientIp '198.51.100.12').Status }
    Assert-Check ($codes[5] -eq 429) "POST ${path}: the sixth attempt from one client -> 429" "(got $($codes -join ','))"
  }
}

Write-Output ''
if ($failures -gt 0) { Write-Output "$failures check(s) failed"; exit 1 }
Write-Output 'all checks passed'
