@echo off
echo === Starting PHP Backend API Server on http://localhost:8000 ===

set PHP_BIN=php
where php >nul 2>nul
if errorlevel 1 (
    if exist "C:\xampp\php\php.exe" (
        set PHP_BIN="C:\xampp\php\php.exe"
    ) else (
        echo [ERROR] PHP binary not found in PATH or C:\xampp\php\php.exe!
        echo Please ensure XAMPP PHP is installed or added to Windows Environment Variables.
        pause
        exit /b 1
    )
)

echo Using PHP binary: %PHP_BIN%
cd /d "%~dp0Backend"
%PHP_BIN% -S localhost:8000 index.php
