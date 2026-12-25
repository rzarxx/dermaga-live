@echo off
title Dermaga Senja
cd /d "%~dp0"
if exist "node\node.exe" set "PATH=%~dp0node;%PATH%"
where node >nul 2>nul || (echo Node.js belum terpasang. Unduh di https://nodejs.org lalu jalankan lagi. & pause & exit /b)
node pasang.js || (pause & exit /b)
start "" http://localhost:3000/?sim=1
node jalankan.js
pause
