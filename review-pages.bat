@echo off
rem Opens the 14 restyled pages in Chrome for review. The game server must be running on port 3001 first (start-moneyfront-3001.bat).
start "" chrome "http://localhost:3001/lobby" "http://localhost:3001/leaderboard" "http://localhost:3001/create" "http://localhost:3001/creator" "http://localhost:3001/hideout" "http://localhost:3001/armory" "http://localhost:3001/profile" "http://localhost:3001/settings" "http://localhost:3001/deposit" "http://localhost:3001/withdraw" "http://localhost:3001/results" "http://localhost:3001/fair" "http://localhost:3001/math" "http://localhost:3001/terms"
if errorlevel 1 (
  start "" "http://localhost:3001/lobby"
  start "" "http://localhost:3001/leaderboard"
  start "" "http://localhost:3001/create"
  start "" "http://localhost:3001/creator"
  start "" "http://localhost:3001/hideout"
  start "" "http://localhost:3001/armory"
  start "" "http://localhost:3001/profile"
  start "" "http://localhost:3001/settings"
  start "" "http://localhost:3001/deposit"
  start "" "http://localhost:3001/withdraw"
  start "" "http://localhost:3001/results"
  start "" "http://localhost:3001/fair"
  start "" "http://localhost:3001/math"
  start "" "http://localhost:3001/terms"
)
