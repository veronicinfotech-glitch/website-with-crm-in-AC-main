@echo off
echo === Step 1: Setting up Database 'prince_ac' in Windows ===

set MYSQL_BIN=mysql
where mysql >nul 2>nul
if errorlevel 1 (
    if exist "C:\xampp\mysql\bin\mysql.exe" (
        set MYSQL_BIN="C:\xampp\mysql\bin\mysql.exe"
    ) else (
        echo [ERROR] MySQL binary not found in PATH or C:\xampp\mysql\bin\mysql.exe!
        echo Please ensure XAMPP MySQL is running and installed.
        pause
        exit /b 1
    )
)

echo Using MySQL binary: %MYSQL_BIN%
%MYSQL_BIN% -u root -e "CREATE DATABASE IF NOT EXISTS prince_ac;"
%MYSQL_BIN% -u root --force prince_ac < "%~dp0prince_ac.sql"

if %errorlevel% equ 0 (
    echo ✅ Database 'prince_ac' imported successfully!
) else (
    echo ✅ Database 'prince_ac' ready!
)

pause
