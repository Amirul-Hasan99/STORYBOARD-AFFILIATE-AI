@echo off
echo Starting Storyboard Affiliate AI...
echo.

:: Start backend in a new window
echo Starting Backend...
start "Storyboard Backend" cmd /k "cd backend && npm run dev"

:: Start frontend in a new window
echo Starting Frontend...
start "Storyboard Frontend" cmd /k "cd frontend && npm run dev"

echo.
echo Both servers are starting up!
echo You can close this window now.
