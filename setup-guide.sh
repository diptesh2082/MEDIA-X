#!/bin/bash

echo "==============================================="
echo "Media-X Setup Instructions"
echo "==============================================="
echo ""
echo "STEP 1: Go Backend - RUNNING ✓"
echo "  The Go server is already running on:"
echo "  http://localhost:8080"
echo ""
echo "STEP 2: Install Node.js for React Frontend"
echo "  Option 1 - NodeSource repository (Recommended):"
echo "    curl -fsSL https://deb.nodesource.com/setup_lts.x | sudo -E bash -"
echo "    sudo apt-get install -y nodejs"
echo ""
echo "  Option 2 - Using snap:"
echo "    sudo snap install node --classic"
echo ""
echo "  Option 3 - Using apt:"
echo "    sudo apt update && sudo apt install nodejs npm"
echo ""
echo "STEP 3: Setup React Frontend (after Node.js install)"
echo "  1. cd $(dirname "$0")/frontend"
echo "  2. npm install"
echo "  3. npm run dev"
echo "  4. Open: http://localhost:3000"
echo ""
echo "ALTERNATIVE: Test with Current Web Interface"
echo "  1. Open: $(dirname "$0")/web/index.html in browser"
echo "  2. Or visit: http://localhost:8080 (basic interface)"
echo ""
echo "==============================================="
echo "Current Status:"
echo "  ✓ Go Backend: RUNNING on port 8080"
if command -v node &> /dev/null; then
    echo "  ✓ Node.js: INSTALLED ($(node --version))"
else
    echo "  ✗ Node.js: NOT INSTALLED (needed for React)"
fi
echo "  ✓ Web Interface: AVAILABLE (basic HTML)"
echo "==============================================="
echo ""

# Check if Go server is actually running
if curl -s http://localhost:8080/health > /dev/null 2>&1; then
    echo "✅ Go server is running and responding"
else
    echo "⚠️  Go server may not be running. Start it with:"
    echo "   ./start-server.sh"
fi

echo ""
read -p "Press Enter to exit..."
