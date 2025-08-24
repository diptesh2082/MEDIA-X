@echo off
echo Starting Media-X Go Server...
cd /d "E:\NewProjects\MEDIA-X\server"
echo Current directory: %CD%
echo.
echo Building server...
go build -o media-x-server.exe main.go
if %errorlevel% neq 0 (
    echo Build failed!
    pause
    exit /b 1
)
echo.
echo Starting server on http://localhost:8080...
echo Press Ctrl+C to stop the server
echo.
media-x-server.exe
