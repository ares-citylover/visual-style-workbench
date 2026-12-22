@echo off
where node >nul 2>nul
if errorlevel 1 (
  echo Install Node.js 22 or newer, or open index.html for offline mode.
  pause
  exit /b 1
)
node "%~dp0style-workbench.mjs"
pause
