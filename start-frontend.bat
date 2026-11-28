@echo off
title CodeBox Frontend
echo =======================================
echo  CodeBox Frontend - http://localhost:5173
echo =======================================
cd /d "%~dp0frontend"
npm run dev
pause
