@echo off
setlocal
cd /d "%~dp0frontend"

if not exist node_modules (
  echo Installing frontend dependencies. This can take a few minutes the first time...
  call npm ci
  if errorlevel 1 goto install_failed
)

echo Starting the Event Operations Portal...
start "Event Operations Portal server" /D "%~dp0frontend" cmd.exe /k "set NG_CLI_ANALYTICS=false && npm start -- --poll 1000"
for /L %%i in (1,1,60) do (
  curl.exe --silent --fail http://127.0.0.1:4200/ -o NUL && goto open_portal
  timeout /t 1 /nobreak >nul
)
echo The server is taking longer than expected. Check the server window for an error.
pause
exit /b 1

:open_portal
start "" "http://localhost:4200/"
exit /b 0

:install_failed
echo Dependency installation failed. Make sure Node.js and npm are installed, then try again.
pause
exit /b 1
