@echo off
title GeoDrop Launcher
echo ============================================
echo   Starting GeoDrop (Backend + Frontend)...
echo ============================================
start "GeoDrop Backend" cmd /k "cd /d "%~dp0backend" && npm.cmd run dev"
start "GeoDrop Frontend" cmd /k "cd /d "%~dp0frontend" && npm.cmd run dev"
timeout /t 3 /nobreak > nul
start http://localhost:5173
