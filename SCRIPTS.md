# Media-X Platform Scripts

This document provides information about all available scripts for running Media-X on both Windows and Ubuntu/Linux systems.

## Quick Start

### Windows Users
```bash
# Start Go backend
start-server.bat

# Start React frontend (separate terminal)
start-react.bat
```

### Ubuntu/Linux Users
```bash
# Start Go backend
./start-server.sh

# Start React frontend (separate terminal)
./start-react.sh
```

## Script Reference

### Root Directory Scripts

| Windows Script | Ubuntu Script | Purpose |
|---------------|---------------|---------|
| `start-server.bat` | `start-server.sh` | Build and start the Go backend server |
| `start-react.bat` | `start-react.sh` | Install dependencies and start React frontend |
| `setup-react.bat` | `setup-react.sh` | Interactive setup guide for React frontend |
| `setup-guide.bat` | `setup-guide.sh` | General setup instructions for the project |
| `launch-react.bat` | `launch-react.sh` | Quick launch script for React frontend |

### Frontend Directory Scripts

| Windows Script | Ubuntu Script | Purpose |
|---------------|---------------|---------|
| `frontend/setup.bat` | `frontend/setup.sh` | Setup React dependencies in frontend directory |
| `frontend/start-react.bat` | `frontend/start-react.sh` | Start React dev server from frontend directory |
| `frontend/start-react.ps1` | N/A | PowerShell version of React startup |

## Prerequisites

### Windows
- **Go**: Download from [golang.org](https://golang.org/dl/)
- **Node.js**: Download LTS version from [nodejs.org](https://nodejs.org/)

### Ubuntu/Linux
- **Go**: 
  ```bash
  sudo apt update
  sudo apt install golang-go
  ```
- **Node.js** (Recommended method):
  ```bash
  curl -fsSL https://deb.nodesource.com/setup_lts.x | sudo -E bash -
  sudo apt-get install -y nodejs
  ```

## Usage Instructions

### 1. Starting the Backend Server

**Windows:**
```bash
start-server.bat
```

**Ubuntu:**
```bash
./start-server.sh
```

This will:
- Navigate to the `server` directory
- Build the Go application
- Start the server on `http://localhost:8080`

### 2. Starting the Frontend

**Windows:**
```bash
start-react.bat
```

**Ubuntu:**
```bash
./start-react.sh
```

This will:
- Navigate to the `frontend` directory
- Install npm dependencies (if needed)
- Start the Vite development server on `http://localhost:3000`

### 3. First-Time Setup

If you're setting up the project for the first time:

**Windows:**
```bash
setup-guide.bat
```

**Ubuntu:**
```bash
./setup-guide.sh
```

This provides step-by-step setup instructions.

## Development Workflow

1. **Start Backend**: Run the Go server first
2. **Start Frontend**: Start the React development server
3. **Access Application**: Open `http://localhost:3000` in your browser
4. **Test Authentication**: Use any phone number with OTP `123456`

## Troubleshooting

### Windows Issues
- **Node.js not found**: Ensure Node.js is installed and restart your terminal
- **PATH issues**: The scripts automatically add Node.js to PATH
- **Permission errors**: Run as Administrator if needed

### Ubuntu Issues
- **Permission denied**: Run `chmod +x *.sh` to make scripts executable
- **Node.js not found**: Use the NodeSource repository for latest version
- **npm issues**: Install npm separately if needed: `sudo apt install npm`

### Common Issues
- **Port conflicts**: Ensure ports 8080 and 3000 are available
- **CORS errors**: The backend is configured to allow frontend origin
- **WebSocket connection**: Ensure both servers are running

## Project Structure

```
MEDIA-X/
├── server/                 # Go backend
│   ├── main.go
│   └── internal/
├── frontend/               # React frontend
│   ├── src/
│   ├── package.json
│   └── vite.config.ts
├── mobile/                 # Flutter mobile app
└── web/                    # Basic web interface
```

## API Endpoints

The Go backend provides 29 API endpoints including:
- Authentication (phone/OTP)
- Real-time messaging
- WebSocket connections
- Payment integration
- Story management
- User management

## Features

- ✅ Phone-based authentication
- ✅ Real-time messaging with WebSocket
- ✅ Material-UI with parallax design
- ✅ TypeScript for type safety
- ✅ State management with Zustand
- ✅ Responsive design
- ✅ Glass morphism effects
- ✅ Animated backgrounds

## Support

For issues or questions:
1. Check the troubleshooting section above
2. Ensure all prerequisites are installed
3. Verify both servers are running
4. Check browser console for errors

---

**Note**: Always start the Go backend server before starting the React frontend to ensure proper API connectivity.
