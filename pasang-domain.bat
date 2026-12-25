@echo off
title Pasang domain lokal Dermaga Senja
fltmc >nul 2>&1
if errorlevel 1 (
  echo Meminta izin administrator. Pilih Yes.
  powershell -NoProfile -Command "Start-Process -FilePath '%~f0' -Verb RunAs"
  exit /b
)
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0pasang-domain.ps1"
echo.
pause
