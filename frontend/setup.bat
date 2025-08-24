@echo off
echo ===============================================
echo Media-X Frontend Setup Script
echo ===============================================
echo.

echo Checking Node.js installation...
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Node.js is not installed or not in PATH
    echo Please download and install Node.js from: https://nodejs.org/
    echo After installation, restart this script
    pause
    exit /b 1
)

echo Node.js found! Version:
node --version
echo.

echo Checking if we're in the frontend directory...
if not exist "package.json" (
    echo ERROR: package.json not found
    echo Please run this script from the frontend directory
    echo cd E:\NewProjects\MEDIA-X\frontend
    pause
    exit /b 1
)

echo Installing React frontend dependencies...
echo This may take a few minutes...
echo.

npm install

if %errorlevel% neq 0 (
    echo.
    echo ERROR: Failed to install dependencies
    echo Please check your internet connection and try again
    pause
    exit /b 1
)

echo.
echo ===============================================
echo Setup completed successfully!
echo ===============================================
echo.
echo To start the development server, run:
echo   npm run dev
echo.
echo The frontend will be available at:
echo   http://localhost:3000
echo.
echo Make sure the Go backend is running on:
echo   http://localhost:8080
echo.
echo ===============================================
pause
