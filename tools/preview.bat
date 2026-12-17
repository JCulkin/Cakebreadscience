@echo off
setlocal
cd /d "%~dp0.."

set "PORT=8765"
set "TARGET=%~1"
if "%TARGET%"=="" set "TARGET=/staging-review/"
if not "%TARGET:~0,1%"=="/" set "TARGET=/%TARGET%"

where node >nul 2>&1
if errorlevel 1 (
  echo Node.js was not found on this PC.
  pause
  exit /b 1
)

node -e "fetch('http://localhost:%PORT%/favicon.png',{method:'HEAD'}).then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))" >nul 2>&1
if %errorlevel%==0 (
  echo Cakebread Science local preview is already running on http://localhost:%PORT%
  start "" "http://localhost:%PORT%%TARGET%"
  exit /b 0
)

echo ============================================================
echo  Cakebread Science — Local Preview Server
echo  URL: http://localhost:%PORT%%TARGET%
echo  (Only visible on this laptop. Close this window to stop.)
echo ============================================================
start "" cmd /c "timeout /t 1 /nobreak >nul & start \"\" \"http://localhost:%PORT%%TARGET%\""
node "%~dp0serve_local.js" %PORT%
