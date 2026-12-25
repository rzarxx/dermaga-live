@echo off
title Dermaga Senja - SERVER
cd /d "%~dp0"
if exist "node\node.exe" set "PATH=%~dp0node;%PATH%"
where node >nul 2>nul || (echo Node.js belum terpasang. Unduh di https://nodejs.org lalu jalankan lagi. & pause & exit /b)
node pasang.js || (pause & exit /b)
echo Bila Windows Firewall bertanya, centang "Jaringan pribadi" lalu pilih Izinkan akses.
node jalankan.js --server
pause
