@echo off
echo ========================================================
echo Starting Swati PostgreSQL Database Manager
echo ========================================================
echo Target Database: swati_visitor (Port 5432)
echo Management UI  : http://localhost:5050
echo.
timeout /t 2 >nul
start "" http://localhost:5050
cd visitor-backend
python db_manager.py 5050
pause
