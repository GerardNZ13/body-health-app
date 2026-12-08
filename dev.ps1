# Starts the dev server with the Node.js installed on this computer (https://nodejs.org).
Set-Location $PSScriptRoot
if (-not (Get-Command npm -ErrorAction SilentlyContinue)) {
  Write-Error 'npm was not found. Install Node.js LTS from https://nodejs.org, then run this again.'
  exit 1
}
if (-not (Test-Path (Join-Path $PSScriptRoot 'node_modules'))) { npm install }
npm run dev
