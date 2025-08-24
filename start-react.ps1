Write-Host "===============================================" -ForegroundColor Cyan
Write-Host "Media-X React Frontend - PowerShell Launch" -ForegroundColor Cyan
Write-Host "===============================================" -ForegroundColor Cyan
Write-Host ""

# Add Node.js to PATH for this session
$env:PATH += ";C:\Program Files\nodejs"

Write-Host "Testing Node.js..." -ForegroundColor Yellow
try {
    $nodeVersion = node --version
    Write-Host "✅ Node.js version: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Node.js not found" -ForegroundColor Red
    exit 1
}

Write-Host "Testing npm..." -ForegroundColor Yellow
try {
    $npmVersion = npm --version
    Write-Host "✅ npm version: $npmVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ npm not found" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "Navigating to frontend directory..." -ForegroundColor Yellow
Set-Location "E:\NewProjects\MEDIA-X\frontend"

Write-Host "Current directory: $(Get-Location)" -ForegroundColor Green
Write-Host ""

Write-Host "Starting React development server..." -ForegroundColor Cyan
Write-Host ""
Write-Host "🚀 The React app will open at: http://localhost:3000" -ForegroundColor Green
Write-Host "🔗 Make sure Go backend is running at: http://localhost:8080" -ForegroundColor Green
Write-Host ""
Write-Host "Press Ctrl+C to stop the server when done testing" -ForegroundColor Yellow
Write-Host ""

# Start the development server
npm run dev
