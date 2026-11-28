$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $root
$out = Join-Path $root "EXAM_MOBILE_Amri_Salim_Bennacef_MohamedAmine_Bricola.zip"
Remove-Item $out -ErrorAction SilentlyContinue
$staging = Join-Path ([System.IO.Path]::GetTempPath()) ("bricola_" + [guid]::NewGuid())
New-Item -ItemType Directory -Path (Join-Path $staging "projet") | Out-Null
New-Item -ItemType Directory -Path (Join-Path $staging "captures") | Out-Null
New-Item -ItemType Directory -Path (Join-Path $staging "validation") | Out-Null
Get-ChildItem -Force | Where-Object { $_.Name -notin @("node_modules", ".expo", "dist", "build", ".git", ".playwright-mcp", "EXAM_MOBILE_Amri_Salim_Bennacef_MohamedAmine_Bricola.zip", "make-zip.sh", "make-zip.ps1", "captures", "validation", "rapport.pdf") } | Copy-Item -Destination (Join-Path $staging "projet") -Recurse -Force
Copy-Item -Path "captures/*" -Destination (Join-Path $staging "captures") -Recurse -Force
Copy-Item -Path "validation/*" -Destination (Join-Path $staging "validation") -Recurse -Force
Copy-Item -Path "README.md", "DECLARATION_SOURCES.md", "rapport.pdf" -Destination $staging
Compress-Archive -Path (Join-Path $staging "*") -DestinationPath $out
Remove-Item $staging -Recurse -Force
Write-Host "Archive créée: $out"
