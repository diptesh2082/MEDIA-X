#!/bin/bash

echo "==============================================="
echo "Starting Media-X Go Server..."
echo "==============================================="

# Change to server directory
cd "$(dirname "$0")/server" || {
    echo "❌ Failed to navigate to server directory"
    exit 1
}

echo "Current directory: $(pwd)"
echo ""

# Check if Go is installed
if ! command -v go &> /dev/null; then
    echo "❌ Go is not installed. Please install Go first:"
    echo "   Ubuntu/Debian: sudo apt update && sudo apt install golang-go"
    echo "   Or download from: https://golang.org/dl/"
    exit 1
fi

echo "✅ Go version: $(go version)"
echo ""

echo "Building server..."
go build -o media-x-server main.go

if [ $? -ne 0 ]; then
    echo "❌ Build failed!"
    read -p "Press Enter to exit..."
    exit 1
fi

echo ""
echo "🚀 Starting server on http://localhost:8080..."
echo "Press Ctrl+C to stop the server"
echo ""

# Make executable if needed
chmod +x media-x-server

# Start the server
./media-x-server
