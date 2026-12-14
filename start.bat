@echo off
setlocal
title Glimmertief
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo [FEHLER] Node.js wurde nicht gefunden. Bitte von https://nodejs.org installieren.
  pause
  exit /b 1
)

rem Windows-Zertifikate mitbenutzen (hilft bei Firmen-/Schulnetzen und Antivirus-Programmen)
node --use-system-ca -e "" >nul 2>nul
if not errorlevel 1 set "NODE_OPTIONS=--use-system-ca"

if exist "node_modules\electron\dist\electron.exe" goto run
if exist node_modules (
  echo Entferne unvollstaendige Installation ...
  rmdir /s /q node_modules 2>nul
)
echo Installiere Abhaengigkeiten ^(einmalig^)...
call npm install
if errorlevel 1 (
  echo [FEHLER] npm install ist fehlgeschlagen. Siehe README.de.md unter "Probleme".
  pause
  exit /b 1
)

:run
call npm start
