[CmdletBinding()]
param(
  [string]$VaultPath = 'D:\CWFD\Obsidian\CFWD Obisidian\CulturaLI',
  [string]$RepoPath = 'E:\GITHUB\Culturali'
)
$ErrorActionPreference = 'Stop'
$repo = (Resolve-Path -LiteralPath $RepoPath).Path
$vault = (Resolve-Path -LiteralPath $VaultPath).Path
Write-Host "Repo: $repo"
Write-Host "Vault: $vault"
Write-Host "Repo exists: $(Test-Path -LiteralPath $repo)"
Write-Host "Vault exists: $(Test-Path -LiteralPath $vault)"
Write-Host "Vault files:"
Get-ChildItem -LiteralPath $vault -Recurse -File -ErrorAction SilentlyContinue | Select-Object -First 50 FullName,Length,LastWriteTime | Format-Table -AutoSize
