@echo off
echo Starting Media-X React Frontend...
echo.

REM Call PowerShell script with proper execution policy
powershell -ExecutionPolicy Bypass -File "%~dp0start-react.ps1"

pause
