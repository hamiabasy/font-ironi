# scripts/package-release.ps1
# Builds a clean, Chrome Web Store-ready ZIP package in dist/

$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
$manifest = Get-Content (Join-Path $root "manifest.json") -Raw | ConvertFrom-Json
$version = $manifest.version

$distDir = Join-Path $root "dist"
$stageDir = Join-Path $distDir "stage"
$zipPath = Join-Path $distDir "font-ironi-v$version.zip"

if (Test-Path $stageDir) { Remove-Item $stageDir -Recurse -Force }
if (Test-Path $zipPath) { Remove-Item $zipPath -Force }
New-Item -ItemType Directory -Force -Path $stageDir | Out-Null

$includeFiles = @(
  "manifest.json",
  "background.js",
  "popup.html",
  "popup.js",
  "styles.css",
  "options.html",
  "options.js",
  "options.css",
  "icon16.png",
  "icon48.png",
  "icon128.png",
  "LICENSE",
  "README.md"
)

$includeDirs = @(
  "src",
  "fonts",
  "_locales"
)

foreach ($f in $includeFiles) {
  $srcPath = Join-Path $root $f
  if (Test-Path $srcPath) {
    Copy-Item $srcPath -Destination (Join-Path $stageDir $f) -Force
  }
}

foreach ($d in $includeDirs) {
  $srcDir = Join-Path $root $d
  if (Test-Path $srcDir) {
    Copy-Item $srcDir -Destination (Join-Path $stageDir $d) -Recurse -Force
  }
}

Compress-Archive -Path "$stageDir\*" -DestinationPath $zipPath -CompressionLevel Optimal
Remove-Item $stageDir -Recurse -Force

$sizeMB = [math]::Round((Get-Item $zipPath).Length / 1MB, 2)
Write-Output "RELEASE PACKAGE READY: $zipPath ($sizeMB MB)"
