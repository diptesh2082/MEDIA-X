#!/bin/bash

echo "Starting Media-X React Frontend..."
echo ""

# Change to the directory where this script is located
cd "$(dirname "$0")" || {
    echo "❌ Failed to navigate to script directory"
    exit 1
}

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js first:"
    echo ""
    echo "Ubuntu/Debian:"
    echo "  curl -fsSL https://deb.nodesource.com/setup_lts.x | sudo -E bash -"
    echo "  sudo apt-get install -y nodejs"
    echo ""
    echo "Or using snap:"
    echo "  sudo snap install node --classic"
    read -p "Press Enter to exit..."
    exit 1
fi

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo "❌ npm is not installed. Installing npm..."
    sudo apt update && sudo apt install npm
    if [ $? -ne 0 ]; then
        echo "❌ Failed to install npm"
        exit 1
    fi
fi

echo "✅ Node.js version: $(node --version)"
echo "✅ npm version: $(npm --version)"
echo ""

echo "Installing dependencies..."
npm install

if [ $? -ne 0 ]; then
    echo "❌ Failed to install dependencies"
    read -p "Press Enter to exit..."
    exit 1
fi

echo ""
echo "✅ Dependencies installed successfully!"
echo ""
echo "Starting React development server..."
echo ""
echo "The app will open at: http://localhost:3000"
echo "Make sure the Go backend is running on: http://localhost:8080"
echo ""

# Start the development server using npx to ensure we get the right vite
npx vite --port 3000
