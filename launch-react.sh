#!/bin/bash

echo "==============================================="
echo "Media-X React Frontend - Final Launch"
echo "==============================================="
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js not found"
    echo ""
    echo "Please install Node.js first:"
    echo "curl -fsSL https://deb.nodesource.com/setup_lts.x | sudo -E bash -"
    echo "sudo apt-get install -y nodejs"
    read -p "Press Enter to exit..."
    exit 1
fi

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo "❌ npm not found"
    echo ""
    echo "Please install npm:"
    echo "sudo apt update && sudo apt install npm"
    read -p "Press Enter to exit..."
    exit 1
fi

echo "✅ Node.js version: $(node --version)"
echo "✅ npm version: $(npm --version)"
echo ""

# Change to frontend directory
cd "$(dirname "$0")/frontend" || {
    echo "❌ Failed to navigate to frontend directory"
    exit 1
}

echo "Current directory: $(pwd)"
echo ""

echo "Starting React development server..."
echo ""
echo "🚀 The React app will open at: http://localhost:3000"
echo "🔗 Make sure Go backend is running at: http://localhost:8080"
echo ""
echo "Press Ctrl+C to stop the server when done testing"
echo ""

# Start the development server
npm run dev

read -p "Press Enter to exit..."
