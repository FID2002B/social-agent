@echo off
cd /d "%~dp0"

echo ===== Social Agent (Next.js) =====
echo.

where npm >nul 2>nul
if errorlevel 1 (
  echo "npm" is not found. Install Node.js from https://nodejs.org
  echo Then double-click this file again.
  pause
  exit /b 1
)

if not exist node_modules (
  echo First run - installing dependencies...
  call npm install
  if errorlevel 1 (
    echo npm install failed.
    pause
    exit /b 1
  )
  echo.
)

echo Open http://localhost:3000 in your browser after you see "Ready".
echo Leave this window open while you use the site. Press Ctrl+C to stop.
echo.

start "" "http://localhost:3000"
call npm run dev

echo.
echo Server stopped or failed.
pause
