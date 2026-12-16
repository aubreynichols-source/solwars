@echo off
rem Stops whatever is serving Moneyfront on port 3001, then starts it again with the newest code.
for /f "tokens=5" %%p in ('netstat -ano ^| findstr ":3001 " ^| findstr LISTENING') do taskkill /F /PID %%p >nul 2>&1
timeout /t 1 >nul
call "%~dp0start-moneyfront-3001.bat"
