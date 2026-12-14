@echo off
setlocal
title Glimmertief - Build
cd /d "%~dp0"

echo ==============================================
echo   GLIMMERTIEF - Windows-Build
echo ==============================================
echo.

where node >nul 2>nul
if errorlevel 1 (
  echo [FEHLER] Node.js wurde nicht gefunden.
  echo Bitte installiere Node.js LTS von https://nodejs.org
  echo und starte build.bat danach erneut.
  echo.
  pause
  exit /b 1
)

for /f "delims=" %%v in ('node -v') do set NODEVER=%%v
echo Node.js gefunden: %NODEVER%
echo.

if not exist node_modules (
  echo [1/2] Installiere Abhaengigkeiten ^(einmalig, kann ein paar Minuten dauern^)...
  call npm install
  if errorlevel 1 (
    echo [FEHLER] npm install ist fehlgeschlagen.
    pause
    exit /b 1
  )
) else (
  echo [1/2] Abhaengigkeiten bereits installiert.
)

echo.
echo [2/2] Baue Glimmertief.exe ...
call npm run build
if errorlevel 1 (
  echo [FEHLER] Der Build ist fehlgeschlagen.
  pause
  exit /b 1
)

echo.
echo ==============================================
echo   Fertig!
echo   Installer:  dist\Glimmertief Setup 1.0.0.exe
echo   Portable:   dist\Glimmertief-Portable.exe
echo ==============================================
echo.
start "" "%~dp0dist"
pause
