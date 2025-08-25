#!/bin/bash

echo "==============================================="
echo "Media-X Frontend Setup Script"
echo "==============================================="
echo ""

echo "Checking Node.js installation..."
if ! command -v node &> /dev/null; then
    echo "ERROR: Node.js is not installed or not in PATH"
    echo ""
    echo "Please install Node.js:"
    echo "Ubuntu/Debian:"
    echo "  curl -fsSL https://deb.nodesource.com/setup_lts.x | sudo -E bash -"
    echo "  sudo apt-get install -y nodejs"
    echo ""
    echo "Or using snap:"
    echo "  sudo snap install node --classic"
    echo ""
    echo "After installation, restart this script"
    read -p "Press Enter to exit..."
    exit 1
fi

echo "✅ Node.js found! Version: $(node --version)"
echo ""

echo "Checking if we're in the frontend directory..."
if [ ! -f "package.json" ]; then
    echo "ERROR: package.json not found"
    echo "Please run this script from the frontend directory:"
    echo "cd $(dirname "$0")/../frontend"
    read -p "Press Enter to exit..."
    exit 1
fi

echo "Installing React frontend dependencies..."
echo "This may take a few minutes..."
echo ""

npm install

if [ $? -ne 0 ]; then
    echo ""
    echo "ERROR: Failed to install dependencies"
    echo "Please check your internet connection and try again"
    read -p "Press Enter to exit..."
    exit 1
fi

echo ""
echo "==============================================="
echo "Setup completed successfully!"
echo "==============================================="
echo ""
echo "To start the development server, run:"
echo "  npm run dev"
echo ""
echo "The frontend will be available at:"
echo "  http://localhost:3000"
echo ""
echo "Make sure the Go backend is running on:"
echo "  http://localhost:8080"
echo ""
echo "==============================================="
read -p "Press Enter to exit..."
