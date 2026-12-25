@echo off
title Jembatan TikFinity ke server game
cd /d "%~dp0"
if exist "node\node.exe" set "PATH=%~dp0node;%PATH%"
where node >nul 2>nul || (echo Node.js belum terpasang. Unduh di https://nodejs.org lalu jalankan lagi. & pause & exit /b)
node pasang.js --inti || (pause & exit /b)
set ALAMAT=
set KUNCI=
if exist jembatan.txt (
  for /f "usebackq tokens=1,2" %%a in ("jembatan.txt") do (
    set ALAMAT=%%a
    set KUNCI=%%b
  )
)
if not defined ALAMAT set /p ALAMAT=Alamat IP server (contoh 192.168.1.20): 
if not defined KUNCI set /p KUNCI=Kunci (tertulis di jendela server): 
>jembatan.txt echo %ALAMAT% %KUNCI%
echo Tersimpan di jembatan.txt. Hapus berkas itu bila alamat atau kunci berubah.
node jembatan.js %ALAMAT% %KUNCI%
pause
