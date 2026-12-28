@echo off
cd /d "%~dp0"
if not exist node_modules call npm.cmd install
start "" /min cmd /c "timeout /t 3 >nul & start http://localhost:5173/"
call npm.cmd run dev
if errorlevel 1 pause
