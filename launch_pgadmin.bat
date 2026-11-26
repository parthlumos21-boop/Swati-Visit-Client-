@echo off
echo ===================================================
echo Launching pgAdmin 4 and PostgreSQL 16
echo ===================================================

echo Checking PostgreSQL 16 Service...
net start postgresql-x64-16

echo Opening pgAdmin 4...
start "" "C:\Program Files\PostgreSQL\16\pgAdmin 4\runtime\pgAdmin4.exe"

echo Done.
pause
