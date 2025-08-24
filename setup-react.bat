@echo off
echo ===============================================
echo Media-X React Frontend Setup Guide
echo ===============================================
echo.

echo STEP 1: Install Node.js
echo -------------------------
echo 1. Open your web browser
echo 2. Go to: https://nodejs.org/
echo 3. Download the LTS version (Long Term Support)
echo 4. Run the installer and follow the setup wizard
echo 5. Restart your command prompt/PowerShell after installation
echo.

echo STEP 2: Verify Installation
echo ---------------------------
echo After installing Node.js, open a new PowerShell window and run:
echo   node --version
echo   npm --version
echo.
echo You should see version numbers if installed correctly.
echo.

echo STEP 3: Setup React Frontend
echo ----------------------------
echo Once Node.js is installed, run these commands:
echo.
echo   cd E:\NewProjects\MEDIA-X\frontend
echo   npm install
echo   npm run dev
echo.

echo STEP 4: Access the Application
echo ------------------------------
echo Backend (Go Server): http://localhost:8080
echo Frontend (React): http://localhost:3000
echo.

echo ===============================================
echo Current Project Status:
echo ===============================================
echo Backend Server: Go with Gin framework
echo Frontend: React 18 + TypeScript + Material-UI
echo Real-time: WebSocket communication
echo Authentication: JWT with phone/OTP
echo.

echo Features Ready:
echo ✓ Phone-based authentication
echo ✓ Real-time messaging
echo ✓ Material-UI components
echo ✓ WebSocket integration
echo ✓ State management with Zustand
echo ✓ TypeScript for type safety
echo.

echo ===============================================
echo Quick Test (after Node.js installation):
echo ===============================================
echo 1. Ensure Go server is running (should be already)
echo 2. cd E:\NewProjects\MEDIA-X\frontend
echo 3. npm install
echo 4. npm run dev
echo 5. Open http://localhost:3000
echo 6. Test login with any phone number and OTP: 123456
echo.

echo Press any key when Node.js is installed...
pause

echo.
echo Checking Node.js installation...
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js not found. Please install Node.js first.
    echo Download from: https://nodejs.org/
    echo Then restart this script.
    pause
    exit /b 1
)

echo ✓ Node.js found! Version:
node --version

echo.
echo Checking npm...
npm --version

echo.
echo Navigating to frontend directory...
cd /d "E:\NewProjects\MEDIA-X\frontend"
if %errorlevel% neq 0 (
    echo ❌ Frontend directory not found
    pause
    exit /b 1
)

echo.
echo Installing React dependencies...
echo This may take a few minutes...
npm install

if %errorlevel% neq 0 (
    echo ❌ Failed to install dependencies
    echo Please check your internet connection and try again
    pause
    exit /b 1
)

echo.
echo ===============================================
echo ✅ Setup Complete!
echo ===============================================
echo.
echo To start the React frontend:
echo   npm run dev
echo.
echo The app will be available at:
echo   http://localhost:3000
echo.
echo Make sure the Go backend is running on:
echo   http://localhost:8080
echo.
echo ===============================================
pause
