@echo off
title CodeBox Backend
echo =======================================
echo  CodeBox Backend - http://localhost:5000
echo =======================================
cd /d "%~dp0backend"
node src/server.js
pause
