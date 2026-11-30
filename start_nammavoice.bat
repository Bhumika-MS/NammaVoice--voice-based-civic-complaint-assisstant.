@echo off
setlocal
set "PROJECT_DIR=%~dp0"
cd /d "%PROJECT_DIR%"

where python >nul 2>nul
if errorlevel 1 (
  echo Python was not found. Install Python 3.10 or newer, then run this file again.
  pause
  exit /b 1
)

python -m pip show Flask >nul 2>nul
if errorlevel 1 (
  echo Installing the Flask backend dependency...
  python -m pip install -r "backend\requirements.txt"
  if errorlevel 1 (
    echo Flask installation failed. Check your internet connection and try again.
    pause
    exit /b 1
  )
)

start "NammaVoice Backend" /D "%PROJECT_DIR%backend" cmd /k python app.py
start "NammaVoice Frontend" /D "%PROJECT_DIR%" cmd /k python -m http.server 5500
timeout /t 3 /nobreak >nul
start "" "http://127.0.0.1:5500/index.html"
echo NammaVoice is starting. Keep both terminal windows open while using the prototype.
endlocal
