#!/bin/bash

echo "==============================================="
echo "Media-X React Frontend Setup Guide"
echo "==============================================="
echo ""

echo "STEP 1: Install Node.js"
echo "-------------------------"
echo "Option 1 - Using NodeSource repository (Recommended):"
echo "  curl -fsSL https://deb.nodesource.com/setup_lts.x | sudo -E bash -"
echo "  sudo apt-get install -y nodejs"
echo ""
echo "Option 2 - Using snap:"
echo "  sudo snap install node --classic"
echo ""
echo "Option 3 - Using apt (older version):"
echo "  sudo apt update"
echo "  sudo apt install nodejs npm"
echo ""

echo "STEP 2: Verify Installation"
echo "---------------------------"
echo "After installing Node.js, run these commands:"
echo "  node --version"
echo "  npm --version"
echo ""
echo "You should see version numbers if installed correctly."
echo ""

echo "STEP 3: Setup React Frontend"
echo "----------------------------"
echo "Once Node.js is installed, run these commands:"
echo ""
echo "  cd $(dirname "$0")/frontend"
echo "  npm install"
echo "  npm run dev"
echo ""

echo "STEP 4: Access the Application"
echo "------------------------------"
echo "Backend (Go Server): http://localhost:8080"
echo "Frontend (React): http://localhost:3000"
echo ""

echo "==============================================="
echo "Current Project Status:"
echo "==============================================="
echo "Backend Server: Go with Gin framework"
echo "Frontend: React 18 + TypeScript + Material-UI"
echo "Real-time: WebSocket communication"
echo "Authentication: JWT with phone/OTP"
echo ""

echo "Features Ready:"
echo "✓ Phone-based authentication"
echo "✓ Real-time messaging"
echo "✓ Material-UI components"
echo "✓ WebSocket integration"
echo "✓ State management with Zustand"
echo "✓ TypeScript for type safety"
echo "✓ Parallax UI design"
echo ""

echo "==============================================="
echo "Quick Test (after Node.js installation):"
echo "==============================================="
echo "1. Ensure Go server is running (should be already)"
echo "2. cd $(dirname "$0")/frontend"
echo "3. npm install"
echo "4. npm run dev"
echo "5. Open http://localhost:3000"
echo "6. Test login with any phone number and OTP: 123456"
echo ""

read -p "Press Enter when Node.js is installed..."

echo ""
echo "Checking Node.js installation..."

if ! command -v node &> /dev/null; then
    echo "❌ Node.js not found. Please install Node.js first."
    echo ""
    echo "Recommended installation:"
    echo "curl -fsSL https://deb.nodesource.com/setup_lts.x | sudo -E bash -"
    echo "sudo apt-get install -y nodejs"
    echo ""
    echo "Then restart this script."
    read -p "Press Enter to exit..."
    exit 1
fi

echo "✅ Node.js found! Version: $(node --version)"

echo ""
echo "Checking npm..."
if ! command -v npm &> /dev/null; then
    echo "❌ npm not found. Installing npm..."
    sudo apt update && sudo apt install npm
    if [ $? -ne 0 ]; then
        echo "❌ Failed to install npm"
        exit 1
    fi
fi

echo "✅ npm version: $(npm --version)"

echo ""
echo "Navigating to frontend directory..."
cd "$(dirname "$0")/frontend" || {
    echo "❌ Frontend directory not found"
    read -p "Press Enter to exit..."
    exit 1
}

echo ""
echo "Installing React dependencies..."
echo "This may take a few minutes..."
npm install

if [ $? -ne 0 ]; then
    echo "❌ Failed to install dependencies"
    echo "Please check your internet connection and try again"
    read -p "Press Enter to exit..."
    exit 1
fi

echo ""
echo "==============================================="
echo "✅ Setup Complete!"
echo "==============================================="
echo ""
echo "To start the React frontend:"
echo "  npm run dev"
echo ""
echo "The app will be available at:"
echo "  http://localhost:3000"
echo ""
echo "Make sure the Go backend is running on:"
echo "  http://localhost:8080"
echo ""
echo "==============================================="
read -p "Press Enter to exit..."
