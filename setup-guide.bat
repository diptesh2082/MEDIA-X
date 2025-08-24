@echo off
echo ===============================================
echo Media-X Setup Instructions
echo ===============================================
echo.
echo STEP 1: Go Backend - RUNNING ✓
echo   The Go server is already running on:
echo   http://localhost:8080
echo.
echo STEP 2: Install Node.js for React Frontend
echo   1. Download Node.js from: https://nodejs.org/
echo   2. Install the LTS version (recommended)
echo   3. Restart your command prompt/PowerShell
echo   4. Run: node --version (to verify installation)
echo.
echo STEP 3: Setup React Frontend (after Node.js install)
echo   1. cd E:\NewProjects\MEDIA-X\frontend
echo   2. npm install
echo   3. npm run dev
echo   4. Open: http://localhost:3000
echo.
echo ALTERNATIVE: Test with Current Web Interface
echo   1. Open: E:\NewProjects\MEDIA-X\web\index.html
echo   2. Or visit: http://localhost:8080 (basic interface)
echo.
echo ===============================================
echo Current Status:
echo   ✓ Go Backend: RUNNING on port 8080
echo   ✗ Node.js: NOT INSTALLED (needed for React)
echo   ✓ Web Interface: AVAILABLE (basic HTML)
echo ===============================================
echo.
pause
