@echo off
echo ===============================================
echo Media-X React Frontend - Final Launch
echo ===============================================
echo.

:: Add Node.js to PATH for this session
set "PATH=%PATH%;C:\Program Files\nodejs"

echo Testing Node.js...
node --version
if %errorlevel% neq 0 (
    echo ❌ Node.js not found even with PATH fix
    pause
    exit /b 1
)

echo Testing npm...
npm --version
if %errorlevel% neq 0 (
    echo ❌ npm not found even with PATH fix
    pause
    exit /b 1
)

echo.
echo ✅ Node.js and npm are working!
echo.

cd /d "E:\NewProjects\MEDIA-X\frontend"

echo Current directory: %CD%
echo.

echo Starting React development server...
echo.
echo 🚀 The React app will open at: http://localhost:3000
echo 🔗 Make sure Go backend is running at: http://localhost:8080
echo.
echo Press Ctrl+C to stop the server when done testing
echo.

npm run dev

pause
