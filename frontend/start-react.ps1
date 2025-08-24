# Media-X React Frontend Startup Script
Write-Host "Starting Media-X React Frontend..." -ForegroundColor Cyan
Write-Host ""

# Set Node.js in PATH
$env:PATH = "C:\Program Files\nodejs;" + $env:PATH

# Change to frontend directory
Set-Location "E:\NewProjects\MEDIA-X\frontend"

Write-Host "Installing dependencies..." -ForegroundColor Yellow
& "C:\Program Files\nodejs\npm.cmd" install

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Failed to install dependencies" -ForegroundColor Red
    Read-Host "Press Enter to exit"
    exit 1
}

Write-Host ""
Write-Host "✅ Dependencies installed successfully!" -ForegroundColor Green
Write-Host ""
Write-Host "Starting React development server..." -ForegroundColor Yellow
Write-Host ""
Write-Host "The app will open at: http://localhost:3000" -ForegroundColor Cyan
Write-Host "Make sure the Go backend is running on: http://localhost:8080" -ForegroundColor Cyan
Write-Host ""

# Run vite with proper PATH
& "C:\Program Files\nodejs\npx.cmd" vite --port 3000
