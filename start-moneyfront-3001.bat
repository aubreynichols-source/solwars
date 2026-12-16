@echo off
title Moneyfront (localhost 3001)
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is not installed. Get Node 22 LTS or newer from https://nodejs.org
  pause
  exit /b 1
)
for /f "tokens=1 delims=v." %%a in ('node -v') do set NODEMAJOR=%%a
for /f "tokens=1,2 delims=." %%a in ('node -v') do set NODEMINOR=%%b
if %NODEMAJOR% LSS 22 (
  echo Moneyfront needs Node 22.13 or newer. You have:
  node -v
  echo Update from https://nodejs.org
  pause
  exit /b 1
)

if not exist node_modules (
  echo Installing packages, first run only...
  call npm install
)

rem real-SOL settings live in money.env (see money.env.example); the file is optional
if exist "%~dp0money.env" for /f "usebackq eol=# tokens=1,* delims==" %%a in ("%~dp0money.env") do set "%%a=%%b"
set PORT=3001
set ALLOW_TEST_SOL=1
set DATA_DIR=%~dp0data

echo.
echo Moneyfront is starting on http://localhost:3001
echo Accounts and matches are saved in the "data" folder.
echo Close this window to stop the server.
echo.
start "" cmd /c "timeout /t 3 >nul & start http://localhost:3001"
node server.js
pause
