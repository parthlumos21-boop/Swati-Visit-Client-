+@echo off
title Swati - pgAdmin 4 Launcher
echo ========================================================
echo Starting pgAdmin 4 with Verified Environment
echo ========================================================

:: 1. Force pure python psycopg implementation (bypasses Windows Application Control on unsigned pq DLL)
set PSYCOPG_IMPL=python

:: 2. Prepend PostgreSQL 16 bin to PATH so libpq.dll is found
set PATH=C:\Program Files\PostgreSQL\16\bin;C:\Program Files\PostgreSQL\16\lib;C:\Program Files\PostgreSQL\16\pgAdmin 4\runtime;%PATH%

:: 3. Terminate any stuck ghost processes from previous attempts
taskkill /F /IM pgAdmin4.exe >nul 2>&1

:: 4. Attempt to start PostgreSQL 16 service if not running
net start postgresql-x64-16 >nul 2>&1

:: 5. Launch pgAdmin 4 Runtime
echo Launching pgAdmin 4...
start "" "C:\Program Files\PostgreSQL\16\pgAdmin 4\runtime\pgAdmin4.exe"

echo.
echo ========================================================
echo pgAdmin 4 has been launched!
echo ========================================================
echo Check your taskbar / screen for the pgAdmin 4 window.
echo.
pause
