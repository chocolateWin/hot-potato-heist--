@echo off
chcp 65001 >nul
cd /d "%~dp0"
title Hot Potato Heist LAN Server
where node >nul 2>nul
if errorlevel 1 (
  echo [ERROR] Node.js is required. Install Node.js 18 or newer first.
  pause
  exit /b 1
)
if not exist "node_modules\ws\package.json" (
  echo Installing LAN dependency...
  call npm install --omit=dev
  if errorlevel 1 (
    echo [ERROR] Dependency installation failed.
    pause
    exit /b 1
  )
)
node server.mjs
pause
