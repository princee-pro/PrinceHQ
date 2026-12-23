<#
.SYNOPSIS
  P1-01 step M: measures the memory of `pnpm build`, `pnpm start` or `pnpm dev`.

.DESCRIPTION
  Run from the repository root, in PowerShell 7, one mode at a time:

    pwsh -NoProfile -File apps/web/scripts/measure.ps1 -Mode build
    pwsh -NoProfile -File apps/web/scripts/measure.ps1 -Mode start   # needs a finished build
    pwsh -NoProfile -File apps/web/scripts/measure.ps1 -Mode dev

  The script launches the command itself and samples, every 2 seconds, the summed
  WorkingSet64 of the node processes in that command's process tree (other node
  processes on the machine are not counted), plus free physical memory.

  - build: runs until the build exits; reports the peak.
  - start: polls / until the first HTTP 200 (seconds since launch), then stays
    idle for -IdleSeconds without requests and reports the idle working set.
  - dev:   polls / until the first 200 (the first compile), records memory, then
    requests /record, /projects/<slug> and /admin, stays idle and reports the steady state.

  start and dev stop the process tree they launched when done. Port 3000 must be free.
  Command output goes to .scratch/measure/ (ignored by Git).
#>
param(
  [Parameter(Mandatory)][ValidateSet('build', 'start', 'dev')][string]$Mode,
  [int]$IntervalSeconds = 2,
  [int]$IdleSeconds = 60,
  [string]$BaseUrl = 'http://localhost:3000',
  [string]$Slug = 'demo-public-flagship'
)
$ErrorActionPreference = 'Stop'
$repoRoot = Resolve-Path (Join-Path $PSScriptRoot '../../..')
$logDir = Join-Path $repoRoot '.scratch/measure'
New-Item -ItemType Directory -Path $logDir -ErrorAction SilentlyContinue | Out-Null
$stamp = Get-Date -Format 'yyyyMMdd-HHmmss'
$commandLog = Join-Path $logDir "$Mode-$stamp.log"
$csv = Join-Path $logDir "$Mode-$stamp.csv"

function Get-FreeMB { [math]::Round((Get-CimInstance Win32_OperatingSystem).FreePhysicalMemory / 1024) }

function Get-TopProcesses {
  Get-Process | Sort-Object WorkingSet64 -Descending | Select-Object -First 8 |
    ForEach-Object { '{0,-28} {1,7} MB' -f $_.ProcessName, [math]::Round($_.WorkingSet64 / 1MB) }
}

# All processes started by the root process, however deep. Visited set guards against PID reuse.
function Get-TreeIds([int]$RootId) {
  $all = Get-CimInstance Win32_Process -Property ProcessId, ParentProcessId
  $children = @{}
  foreach ($p in $all) {
    if (-not $children.ContainsKey($p.ParentProcessId)) { $children[$p.ParentProcessId] = [System.Collections.Generic.List[int]]::new() }
    $children[$p.ParentProcessId].Add([int]$p.ProcessId)
  }
  $seen = [System.Collections.Generic.HashSet[int]]::new()
  $queue = [System.Collections.Generic.Queue[int]]::new()
  $queue.Enqueue($RootId)
  while ($queue.Count -gt 0) {
    $id = $queue.Dequeue()
    if (-not $seen.Add($id)) { continue }
    if ($children.ContainsKey([uint32]$id)) { foreach ($c in $children[[uint32]$id]) { $queue.Enqueue($c) } }
  }
  $seen
}

$script:samples = [System.Collections.Generic.List[object]]::new()
function Add-Sample([int]$RootId, [datetime]$Start, [string]$Phase) {
  $ids = Get-TreeIds $RootId
  $node = @(Get-Process -Name node -ErrorAction SilentlyContinue | Where-Object { $ids.Contains($_.Id) })
  $sample = [pscustomobject]@{
    Seconds   = [math]::Round(((Get-Date) - $Start).TotalSeconds, 1)
    Phase     = $Phase
    NodeMB    = [math]::Round((($node | Measure-Object WorkingSet64 -Sum).Sum) / 1MB)
    NodeCount = $node.Count
    FreeMB    = Get-FreeMB
  }
  $script:samples.Add($sample)
  $sample
}

function Get-Status([string]$Path, [string]$HostHeader = '') {
  $curlArgs = @('-s', '-o', 'NUL', '-w', '%{http_code}', '--max-time', '120')
  if ($HostHeader) { $curlArgs += @('-H', "Host: $HostHeader") }
  $code = & curl.exe @curlArgs "$BaseUrl$Path"
  if ($LASTEXITCODE -ne 0) { return 0 }
  [int]$code
}

if ($Mode -ne 'build' -and (Get-NetTCPConnection -LocalPort 3000 -State Listen -ErrorAction SilentlyContinue)) {
  throw 'port 3000 is already in use: stop the other server first'
}

$freeBefore = Get-FreeMB
Write-Output "free memory before: $freeBefore MB"
Write-Output 'top 8 processes before:'
Get-TopProcesses | ForEach-Object { "  $_" }

$start = Get-Date
$proc = Start-Process -FilePath 'cmd.exe' -ArgumentList '/d', '/c', "pnpm $Mode > `"$commandLog`" 2>&1" `
  -WorkingDirectory $repoRoot -WindowStyle Hidden -PassThru
$results = [ordered]@{}

try {
  if ($Mode -eq 'build') {
    while (-not $proc.HasExited) {
      [void](Add-Sample $proc.Id $start 'build')
      Start-Sleep -Seconds $IntervalSeconds
    }
    $proc.WaitForExit()
    $results['build exit code'] = $proc.ExitCode
    $results['build seconds'] = [math]::Round(((Get-Date) - $start).TotalSeconds)
    $results['build peak node MB'] = ($samples | Measure-Object NodeMB -Maximum).Maximum
    $results['samples with free memory < 512 MB'] = @($samples | Where-Object FreeMB -lt 512).Count
  }
  else {
    $deadline = $start.AddSeconds($(if ($Mode -eq 'dev') { 300 } else { 60 }))
    $nextSample = Get-Date
    $first = $null
    while (-not $first) {
      if ((Get-Date) -gt $deadline) { throw "no HTTP 200 from / within the deadline (see $commandLog)" }
      if ($proc.HasExited) { throw "pnpm $Mode exited early (see $commandLog)" }
      if ((Get-Date) -ge $nextSample) { [void](Add-Sample $proc.Id $start 'waiting'); $nextSample = (Get-Date).AddSeconds($IntervalSeconds) }
      if ((Get-Status '/') -eq 200) { $first = Get-Date } else { Start-Sleep -Milliseconds 250 }
    }
    $results['seconds to first 200 on /'] = [math]::Round(($first - $start).TotalSeconds, 1)
    $afterFirst = Add-Sample $proc.Id $start 'after first 200'
    $results['node MB after first 200'] = $afterFirst.NodeMB

    if ($Mode -eq 'dev') {
      foreach ($path in @('/record', "/projects/$Slug", '/admin')) {
        $results["dev status $path"] = Get-Status $path
        [void](Add-Sample $proc.Id $start "after $path")
      }
      $results['dev peak node MB (all routes compiled)'] = ($samples | Measure-Object NodeMB -Maximum).Maximum
    }

    $idleUntil = (Get-Date).AddSeconds($IdleSeconds)
    while ((Get-Date) -lt $idleUntil) {
      [void](Add-Sample $proc.Id $start 'idle')
      Start-Sleep -Seconds $IntervalSeconds
    }
    $idle = @($samples | Where-Object Phase -eq 'idle')
    $results["node MB idle (last sample, after $IdleSeconds s)"] = $idle[-1].NodeMB
    $results['node MB idle (max during idle)'] = ($idle | Measure-Object NodeMB -Maximum).Maximum
    $results['node processes in tree'] = $idle[-1].NodeCount
    Write-Output 'top 8 processes while running:'
    Get-TopProcesses | ForEach-Object { "  $_" }
  }
}
finally {
  if (-not $proc.HasExited) { & taskkill.exe /PID $proc.Id /T /F | Out-Null }
  $samples | Export-Csv -Path $csv -NoTypeInformation
}

$results['free memory min during run MB'] = ($samples | Measure-Object FreeMB -Minimum).Minimum
$results['free memory after MB'] = Get-FreeMB
Write-Output "results ($Mode):"
$results.GetEnumerator() | ForEach-Object { '  {0}: {1}' -f $_.Key, $_.Value }
Write-Output "samples: $csv"
Write-Output "command output: $commandLog"
if ($Mode -eq 'build' -and $results['build exit code'] -ne 0) { exit 1 }
