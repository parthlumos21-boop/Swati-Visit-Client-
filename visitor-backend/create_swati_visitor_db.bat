@echo off
setlocal
echo ========================================================
echo Creating 'swati_visitor' Database in Existing PostgreSQL 16
echo ========================================================

set PG_BIN=C:\Program Files\PostgreSQL\16\bin

echo.
echo Make sure PostgreSQL 16 service is running (net start postgresql-x64-16).
echo.

set /p PGPASSWORD="Enter your 'postgres' superuser password [default: root]: "
if "%PGPASSWORD%"=="" set PGPASSWORD=root
export PGPASSWORD=%PGPASSWORD%

"%PG_BIN%\createdb.exe" -h localhost -p 5432 -U postgres swati_visitor

if %ERRORLEVEL% equ 0 (
    echo.
    echo ========================================================
    echo SUCCESS! Database 'swati_visitor' created in existing server.
    echo ========================================================
    echo.
    echo Running Alembic migrations to create tables...
    python -m alembic upgrade head
) else (
    echo.
    echo Note: If database already exists, you can run migrations directly:
    echo   python -m alembic upgrade head
)

pause
