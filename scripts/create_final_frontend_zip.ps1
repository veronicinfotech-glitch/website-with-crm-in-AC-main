# Prince AC - Final Production Frontend ZIP for MilesWeb
$ErrorActionPreference = "Stop"

$projectRoot = $PSScriptRoot | Split-Path -Parent
$distDir = Join-Path $projectRoot "dist"
$targetZipName = "princeac-frontend-final-production-2026-10-28.zip"
$targetZip = Join-Path $projectRoot $targetZipName

Write-Host "Project Root: $projectRoot"
Write-Host "Dist Directory: $distDir"
Write-Host "Target ZIP: $targetZip"

if (-not (Test-Path $distDir)) {
    Write-Error "dist directory does not exist! Run npm run build first."
}

if (Test-Path $targetZip) {
    Write-Host "Removing existing $targetZipName..."
    Remove-Item -Path $targetZip -Force
}

Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem

$archive = [System.IO.Compression.ZipFile]::Open($targetZip, [System.IO.Compression.ZipArchiveMode]::Create)

$distFiles = Get-ChildItem -Path $distDir -Recurse -File -Force
$includedCount = 0

foreach ($file in $distFiles) {
    # Compute relative path using forward slashes for Linux/MilesWeb compatibility
    $relative = $file.FullName.Substring($distDir.Length + 1).Replace("\", "/")
    
    # Safety checks: never include sensitive or development files
    if ($relative -match "(^|/)\.env") {
        Write-Warning "Skipping .env file in frontend: $relative"
        continue
    }
    if ($relative -match "\.map$") {
        Write-Warning "Skipping source map: $relative"
        continue
    }
    if ($relative -match "(^|/)\.git") {
        Write-Warning "Skipping git file: $relative"
        continue
    }
    if ($relative -match "(^|/)node_modules") {
        Write-Warning "Skipping node_modules: $relative"
        continue
    }

    $entry = $archive.CreateEntry($relative, [System.IO.Compression.CompressionLevel]::Optimal)
    $entryStream = $entry.Open()
    $fileStream = [System.IO.File]::OpenRead($file.FullName)
    $fileStream.CopyTo($entryStream)
    $fileStream.Close()
    $entryStream.Close()
    $includedCount++
}

$archive.Dispose()
Write-Host "Successfully created $targetZipName with $includedCount files." -ForegroundColor Green
