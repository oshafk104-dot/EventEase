@echo off
setlocal
cd /d "%~dp0backend"
echo Starting the Java API on port 8080...
if exist "%~dp0.tools\apache-maven-3.10.3\bin\mvn.cmd" (
  call "%~dp0.tools\apache-maven-3.10.3\bin\mvn.cmd" spring-boot:run
) else (
  where mvn >nul 2>nul
  if errorlevel 1 (
    echo Maven is required. Install Apache Maven and add it to PATH.
    pause
    exit /b 1
  )
  call mvn spring-boot:run
)
echo.
echo The API has stopped. Read any error above, or close this window when finished.
pause
