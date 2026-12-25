@echo off
title Dermaga Senja - mulai semua
if not exist "%~dp0mulai-semua.ps1" (
  echo Ekstrak dulu berkas ZIP-nya ke sebuah folder, jangan dijalankan dari dalam zip.
  pause
  exit /b
)
echo.
echo   DERMAGA SENJA
echo   Memasang yang kurang, lalu menyalakan game, TikFinity, dan LIVE Studio.
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0mulai-semua.ps1"
echo.
pause
