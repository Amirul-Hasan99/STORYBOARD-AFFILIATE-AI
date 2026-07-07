@echo off
setlocal

:: Check if git repository is initialized
if not exist ".git" (
    echo Initializing git repository...
    git init
    git branch -M main
    git remote add origin https://github.com/Amirul-Hasan99/STORYBOARD-AFFILIATE-AI.git
    echo.
)

:: Get commit message from user input, or use a default one
set "commit_message=%~1"
if "%commit_message%"=="" (
    set /p "commit_message=Enter commit message (or press enter for default 'Update'): "
)
if "%commit_message%"=="" set "commit_message=Update project"

echo Staging changes...
git add .

echo.
echo Committing changes with message: "%commit_message%"
git commit -m "%commit_message%"

echo.
echo Pushing to GitHub (origin main)...
git push -u origin main

echo.
echo Done!
pause
