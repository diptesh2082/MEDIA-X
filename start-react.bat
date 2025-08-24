@echo off
echo Starting Media-X React Frontend...
echo.

cd /d "E:\NewProjects\MEDIA-X\frontend"

echo Installing dependencies...
call "C:\Program Files\nodejs\npm.cmd" install

if %errorlevel% neq 0 (
    echo.
    echo Installation failed. Trying to fix PATH and retry...
    set "PATH=%PATH%;C:\Program Files\nodejs"
    npm install
)

if %errorlevel% neq 0 (
    echo ❌ Failed to install dependencies
    pause
    exit /b 1
)

echo.
echo ✅ Dependencies installed successfully!
echo.
echo Starting React development server...
echo.
echo The app will open at: http://localhost:3000
echo Make sure the Go backend is running on: http://localhost:8080
echo.

call "C:\Program Files\nodejs\npm.cmd" run dev
