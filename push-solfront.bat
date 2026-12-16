@echo off
rem Sends everything in this folder to GitHub (repository solwars, branch main). Northflank builds from there.
cd /d "%~dp0"
git add -A
git commit -m "SolFront update %date% %time:~0,5%"
git push solwars merged:main
echo.
if errorlevel 1 (echo PUSH FAILED - read the lines above) else (echo DONE - pushed to GitHub)
echo This window closes in 20 seconds.
timeout /t 20 >nul
