@echo off
title Siapkan alamat untuk TikTok LIVE Studio
if not exist "%~dp0siapkan-live-studio.ps1" (
  echo Berkas pendamping tidak ditemukan. Ekstrak dulu berkas ZIP-nya, jangan dijalankan dari dalam zip.
  pause
  exit /b
)
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0siapkan-live-studio.ps1"
echo.
pause
