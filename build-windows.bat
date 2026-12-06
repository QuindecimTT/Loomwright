@echo off
cd /d "%~dp0"
echo Installing dependencies (first run takes a few minutes)...
call npm install || goto :err
echo Building Windows installer...
call npm run dist || goto :err
echo.
echo Done! Your installer is in the "dist" folder.
explorer dist
pause
exit /b 0
:err
echo Something went wrong. Make sure Node.js is installed from https://nodejs.org
pause
