@echo off
setlocal
cd /d "%~dp0.."

set "PORT=8765"
set "TARGET=%~1"
if "%TARGET%"=="" set "TARGET=/staging-review/"
if not "%TARGET:~0,1%"=="/" set "TARGET=/%TARGET%"

set "PY="
if exist "C:\Users\culki\AppData\Local\Python\bin\python.exe" set "PY=C:\Users\culki\AppData\Local\Python\bin\python.exe"
if "%PY%"=="" where python >nul 2>&1 && set "PY=python"
if "%PY%"=="" where py >nul 2>&1 && set "PY=py"
if "%PY%"=="" (
  echo Python was not found on this PC.
  pause
  exit /b 1
)

"%PY%" -c "import socket,sys; s=socket.socket(); s.settimeout(0.3); sys.exit(0 if s.connect_ex(('127.0.0.1',%PORT%))==0 else 1)"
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
"%PY%" -m http.server %PORT% --bind 127.0.0.1
