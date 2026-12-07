[CmdletBinding()]
param(
  [string]$RepoPath = 'E:\GITHUB\Culturali',
  [string]$VaultPath = 'D:\CWFD\Obsidian\CFWD Obisidian\CulturaLI',
  [string]$SourceRelative = 'docs',
  [string]$TargetRelative = 'REPOSITORY-DOCS',
  [ValidateSet('DryRun','Apply')]
  [string]$Mode = 'DryRun',
  [switch]$Apply
)

$ErrorActionPreference = 'Stop'
if ($Apply) { $Mode = 'Apply' }

function Write-Info($msg) { Write-Host "[knowledge-bridge] $msg" }
function Get-Sha256([string]$path) {
  return (Get-FileHash -LiteralPath $path -Algorithm SHA256).Hash.ToLowerInvariant()
}

$repo = (Resolve-Path -LiteralPath $RepoPath).Path
$vault = (Resolve-Path -LiteralPath $VaultPath).Path
$source = Join-Path $repo $SourceRelative
$target = Join-Path $vault $TargetRelative
$manifestDir = Join-Path $repo 'docs\integrations\obsidian\manifests'
New-Item -ItemType Directory -Force -Path $manifestDir | Out-Null

if (-not (Test-Path -LiteralPath $source)) { throw "Source not found: $source" }
if (-not (Test-Path -LiteralPath $vault)) { throw "Vault target not found: $vault" }

$excludePattern = '\\node_modules\\|\\\.git\\|\\\.venv\\|\\venv\\|\\__pycache__\\|\\site-packages\\|\\\.env|\.pem$|\.key$|\.p12$|service-account|secret'
$files = Get-ChildItem -LiteralPath $source -Recurse -File | Where-Object {
  $_.FullName -notmatch $excludePattern -and $_.Extension -in @('.md')
}

$actions = @()
foreach ($f in $files) {
  $rel = $f.FullName.Substring($source.Length).TrimStart('\','/')
  $dest = Join-Path $target $rel
  $srcHash = Get-Sha256 $f.FullName
  $action = 'COPY'
  $destHash = $null
  $reason = ''
  if (Test-Path -LiteralPath $dest) {
    $destHash = Get-Sha256 $dest
    if ($destHash -eq $srcHash) { $action = 'SKIP_IDENTICAL' }
    else { $action = 'CONFLICT_OR_UPDATE'; $reason = 'destination exists with different content; no overwrite in dry-run/apply without explicit force' }
  }
  $actions += [pscustomobject]@{
    relativePath = $rel
    source = $f.FullName
    destination = $dest
    sourceHash = $srcHash
    destinationHash = $destHash
    action = $action
    reason = $reason
  }
}

$manifest = [pscustomobject]@{
  timestamp = (Get-Date).ToString('o')
  mode = $Mode
  repo = $repo
  vault = $vault
  source = $source
  target = $target
  totalFiles = $actions.Count
  actions = $actions
}

$stamp = (Get-Date).ToString('yyyyMMdd-HHmmss')
$manifestPath = Join-Path $manifestDir "sync-manifest-$stamp.json"
$manifest | ConvertTo-Json -Depth 8 | Set-Content -LiteralPath $manifestPath -Encoding UTF8

Write-Info "Mode: $Mode"
Write-Info "Files evaluated: $($actions.Count)"
Write-Info "Manifest: $manifestPath"
$actions | Group-Object action | ForEach-Object { Write-Info ("  " + $_.Name + ": " + $_.Count) }

if ($Mode -eq 'Apply') {
  foreach ($a in $actions) {
    if ($a.action -eq 'COPY') {
      $dir = Split-Path -Parent $a.destination
      New-Item -ItemType Directory -Force -Path $dir | Out-Null
      Copy-Item -LiteralPath $a.source -Destination $a.destination -Force:$false
      Write-Info "COPIED $($a.relativePath)"
    } else {
      Write-Info "SKIPPED $($a.relativePath) ($($a.action))"
    }
  }
  Write-Info "Apply complete. Conflicts/updates were not overwritten."
} else {
  Write-Info "Dry-run complete. No files written to vault."
}
