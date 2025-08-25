#!/bin/bash

echo "==============================================="
echo "Media-X Complete Ubuntu Setup Script"
echo "==============================================="
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${GREEN}✅ $1${NC}"
}

print_error() {
    echo -e "${RED}❌ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

print_info() {
    echo -e "${BLUE}ℹ️  $1${NC}"
}

print_header() {
    echo -e "${CYAN}$1${NC}"
}

# Check if running as root
if [ "$EUID" -eq 0 ]; then
    print_error "Please don't run this script as root (sudo)"
    exit 1
fi

print_header "STEP 1: Checking Prerequisites..."
echo ""

# Check Go installation
print_info "Checking Go installation..."
if command -v go &> /dev/null; then
    GO_VERSION=$(go version | awk '{print $3}')
    print_status "Go is installed: $GO_VERSION"
else
    print_warning "Go is not installed. Installing Go..."
    sudo apt update
    sudo apt install golang-go -y
    if command -v go &> /dev/null; then
        print_status "Go installed successfully: $(go version | awk '{print $3}')"
    else
        print_error "Failed to install Go"
        exit 1
    fi
fi

# Check Node.js installation
print_info "Checking Node.js installation..."
if command -v node &> /dev/null; then
    NODE_VERSION=$(node --version)
    if [[ "$NODE_VERSION" == v1[6-9].* ]] || [[ "$NODE_VERSION" == v[2-9][0-9].* ]]; then
        print_status "Node.js is installed: $NODE_VERSION"
    else
        print_warning "Node.js version is too old: $NODE_VERSION"
        print_info "Installing latest Node.js from NodeSource..."
        curl -fsSL https://deb.nodesource.com/setup_lts.x | sudo -E bash -
        sudo apt-get install -y nodejs
        print_status "Node.js updated to: $(node --version)"
    fi
else
    print_warning "Node.js is not installed. Installing from NodeSource..."
    curl -fsSL https://deb.nodesource.com/setup_lts.x | sudo -E bash -
    sudo apt-get install -y nodejs
    if command -v node &> /dev/null; then
        print_status "Node.js installed successfully: $(node --version)"
    else
        print_error "Failed to install Node.js"
        exit 1
    fi
fi

# Check npm
print_info "Checking npm..."
if command -v npm &> /dev/null; then
    print_status "npm is available: $(npm --version)"
else
    print_warning "npm not found, installing..."
    sudo apt install npm -y
fi

echo ""
print_header "STEP 2: Setting up Project..."
echo ""

# Get script directory
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$SCRIPT_DIR"

print_info "Project directory: $PROJECT_ROOT"

# Make all scripts executable
print_info "Making scripts executable..."
chmod +x "$PROJECT_ROOT"/*.sh
chmod +x "$PROJECT_ROOT"/frontend/*.sh
print_status "Scripts made executable"

echo ""
print_header "STEP 3: Building Go Backend..."
echo ""

cd "$PROJECT_ROOT/server" || {
    print_error "Failed to navigate to server directory"
    exit 1
}

print_info "Building Go server..."
go build -o media-x-server main.go

if [ $? -eq 0 ]; then
    print_status "Go server built successfully"
    chmod +x media-x-server
else
    print_error "Failed to build Go server"
    exit 1
fi

echo ""
print_header "STEP 4: Setting up React Frontend..."
echo ""

cd "$PROJECT_ROOT/frontend" || {
    print_error "Failed to navigate to frontend directory"
    exit 1
}

print_info "Installing React dependencies..."
npm install

if [ $? -eq 0 ]; then
    print_status "React dependencies installed successfully"
else
    print_error "Failed to install React dependencies"
    exit 1
fi

echo ""
print_header "==============================================="
print_header "🎉 Setup Complete!"
print_header "==============================================="
echo ""

print_status "Prerequisites installed:"
echo "  • Go: $(go version | awk '{print $3}')"
echo "  • Node.js: $(node --version)"
echo "  • npm: $(npm --version)"
echo ""

print_status "Project components ready:"
echo "  • Go backend server built"
echo "  • React frontend dependencies installed"
echo "  • All scripts made executable"
echo ""

print_header "To start the application:"
echo ""
print_info "1. Start the Go backend server:"
echo "   cd $PROJECT_ROOT"
echo "   ./start-server.sh"
echo ""
print_info "2. Start the React frontend (in a new terminal):"
echo "   cd $PROJECT_ROOT"
echo "   ./start-react.sh"
echo ""
print_info "3. Access the application:"
echo "   • Backend: http://localhost:8080"
echo "   • Frontend: http://localhost:3000"
echo ""

print_header "Available Ubuntu scripts:"
echo "  • ./start-server.sh    - Start Go backend"
echo "  • ./start-react.sh     - Start React frontend"
echo "  • ./setup-guide.sh     - Show setup instructions"
echo "  • ./launch-react.sh    - Quick React launcher"
echo ""

print_status "Setup completed successfully!"
print_info "You can now start developing with Media-X on Ubuntu!"

echo ""
read -p "Press Enter to exit..."
