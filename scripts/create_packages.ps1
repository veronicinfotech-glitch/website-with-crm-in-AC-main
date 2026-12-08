# Prince AC - Production Packaging Script
$ErrorActionPreference = "Stop"

$projectRoot = $PSScriptRoot | Split-Path -Parent
$distDir = Join-Path $projectRoot "dist"
$backendDir = Join-Path $projectRoot "Backend"

$frontendZip = Join-Path $projectRoot "princeac-frontend-production-2026-10-27.zip"
$backendZip = Join-Path $projectRoot "princeac-backend-production-2026-10-27.zip"

Write-Host "Project Root: $projectRoot"

# 1. Validate PHP syntax in Backend
Write-Host "--- Checking PHP Syntax ---"
$phpFiles = Get-ChildItem -Path $backendDir -Recurse -Filter "*.php"
$syntaxErrors = 0
foreach ($file in $phpFiles) {
    $result = & "C:\xampp\php\php.exe" -l $file.FullName 2>&1
    if ($LASTEXITCODE -ne 0) {
        Write-Host "PHP Syntax Error in $($file.FullName): $result" -ForegroundColor Red
        $syntaxErrors++
    }
}
if ($syntaxErrors -gt 0) {
    Write-Error "Aborting: Found $syntaxErrors PHP syntax errors."
}
Write-Host "PHP Syntax Check Passed: $($phpFiles.Count) files checked with 0 errors." -ForegroundColor Green

# 2. Package Frontend ZIP
Write-Host "--- Packaging Frontend ZIP ---"
if (Test-Path $frontendZip) {
    Remove-Item -Path $frontendZip -Force
}

Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem

$frontendArchive = [System.IO.Compression.ZipFile]::Open($frontendZip, [System.IO.Compression.ZipArchiveMode]::Create)

$distFiles = Get-ChildItem -Path $distDir -Recurse -File -Force
$frontendIncludedCount = 0
foreach ($file in $distFiles) {
    $relative = $file.FullName.Substring($distDir.Length + 1).Replace("\", "/")
    
    # Exclude any .env files or source maps if present
    if ($relative -match "(^|/)\.env") {
        Write-Warning "Skipping .env file in frontend: $relative"
        continue
    }

    $entry = $frontendArchive.CreateEntry($relative, [System.IO.Compression.CompressionLevel]::Optimal)
    $entryStream = $entry.Open()
    $fileStream = [System.IO.File]::OpenRead($file.FullName)
    $fileStream.CopyTo($entryStream)
    $fileStream.Close()
    $entryStream.Close()
    $frontendIncludedCount++
}
$frontendArchive.Dispose()
Write-Host "Frontend ZIP created with $frontendIncludedCount files: $frontendZip" -ForegroundColor Green

# 3. Package Backend ZIP
Write-Host "--- Packaging Backend ZIP ---"
if (Test-Path $backendZip) {
    Remove-Item -Path $backendZip -Force
}

$backendArchive = [System.IO.Compression.ZipFile]::Open($backendZip, [System.IO.Compression.ZipArchiveMode]::Create)

$backendFiles = Get-ChildItem -Path $backendDir -Recurse -File -Force
$backendIncludedCount = 0
foreach ($file in $backendFiles) {
    $relative = $file.FullName.Substring($backendDir.Length + 1).Replace("\", "/")

    # Exclusions
    if ($relative -match "^uploads(/|$)") { continue }
    if ($relative -match "^config\.zip$") { continue }
    if ($relative -match "^test_.*\.php$") { continue }
    if ($relative -match "^check_.*\.php$") { continue }
    if ($relative -match "(^|/)\.env$") { continue }
    if ($relative -match "\.log$") { continue }
    if ($relative -match "\.git") { continue }
    if ($relative -match "^node_modules") { continue }

    $entry = $backendArchive.CreateEntry($relative, [System.IO.Compression.CompressionLevel]::Optimal)
    $entryStream = $entry.Open()
    $fileStream = [System.IO.File]::OpenRead($file.FullName)
    $fileStream.CopyTo($entryStream)
    $fileStream.Close()
    $entryStream.Close()
    $backendIncludedCount++
}
$backendArchive.Dispose()
Write-Host "Backend ZIP created with $backendIncludedCount files: $backendZip" -ForegroundColor Green

# 4. Verification and Hashes
function Get-FileDetails($path) {
    $item = Get-Item $path
    $sha = (Get-FileHash -Path $path -Algorithm SHA256).Hash.ToLower()
    [PSCustomObject]@{
        Path = $path
        Name = $item.Name
        Length = $item.Length
        SizeMB = [Math]::Round($item.Length / 1MB, 2)
        SHA256 = $sha
    }
}

Write-Host "--- Release Archive Details ---"
$fDetails = Get-FileDetails $frontendZip
$bDetails = Get-FileDetails $backendZip

$fDetails | Format-List
$bDetails | Format-List
