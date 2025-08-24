# Media-X Frontend

A modern React-based frontend for the Media-X social chat platform, built with TypeScript, Material-UI, and real-time WebSocket communication.

## Tech Stack

- **React 18** - Modern React with hooks and concurrent features
- **TypeScript** - Type-safe development
- **Material-UI (MUI) v5** - Professional component library
- **Zustand** - Lightweight state management
- **Socket.io Client** - Real-time WebSocket communication
- **Vite** - Fast build tool and development server
- **Framer Motion** - Smooth animations

## Features

- 🔐 **Phone-based Authentication** - OTP verification flow
- 💬 **Real-time Messaging** - Instant chat with WebSocket
- 📱 **Responsive Design** - Works on mobile and desktop
- 🎨 **Material Design** - Beautiful, intuitive interface
- 🔔 **Live Status** - Online/offline indicators
- 📊 **State Management** - Efficient data handling with Zustand

## Prerequisites

Before running this frontend, make sure you have:

1. **Node.js 18+** installed
2. **Go backend server** running on `http://localhost:8080`

## Setup Instructions

### 1. Install Node.js

Download and install Node.js from [nodejs.org](https://nodejs.org/)

### 2. Install Dependencies

```bash
cd E:\\NewProjects\\MEDIA-X\\frontend
npm install
```

### 3. Start Development Server

```bash
npm run dev
```

The frontend will be available at `http://localhost:3000`

### 4. Build for Production

```bash
npm run build
```

## Project Structure

```
frontend/
├── src/
│   ├── components/          # Reusable UI components
│   ├── pages/              # Main page components
│   │   ├── LoginPage.tsx   # Phone & OTP authentication
│   │   └── ChatPage.tsx    # Main chat interface
│   ├── services/           # API and WebSocket services
│   │   ├── api.ts          # REST API functions
│   │   └── websocket.ts    # WebSocket hook
│   ├── store/              # State management
│   │   ├── authStore.ts    # Authentication state
│   │   └── chatStore.ts    # Chat and message state
│   ├── App.tsx             # Main app component
│   └── main.tsx            # App entry point
├── package.json            # Dependencies and scripts
├── vite.config.ts          # Vite configuration
├── tsconfig.json           # TypeScript configuration
└── index.html              # HTML template
```

## API Integration

The frontend integrates with the Go backend through:

### REST API Endpoints
- `POST /api/auth/login` - Send OTP
- `POST /api/auth/verify-otp` - Verify OTP & get JWT
- `GET /api/chats` - Get user's chats
- `GET /api/chats/:id/messages` - Get chat messages
- `POST /api/chats/:id/messages` - Send message (also via WebSocket)

### WebSocket Events
- `connect` - Establish connection with JWT auth
- `join_chat` - Join chat room
- `leave_chat` - Leave chat room
- `send_message` - Send real-time message
- `message` - Receive real-time message

## State Management

### Auth Store (`authStore.ts`)
```typescript
{
  isAuthenticated: boolean
  token: string | null
  user: { id, phone, name } | null
  setToken: (token) => void
  setUser: (user) => void
  logout: () => void
}
```

### Chat Store (`chatStore.ts`)
```typescript
{
  chats: Chat[]
  messages: Record<chatId, Message[]>
  selectedChatId: string | null
  isConnected: boolean
  // Actions for managing chats and messages
}
```

## Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run TypeScript checks

### Environment Setup

The frontend expects the Go backend to be running on `http://localhost:8080`. If your backend runs on a different port, update the API_BASE_URL in `src/services/api.ts`.

## Features in Detail

### Authentication Flow
1. User enters phone number
2. OTP sent via backend
3. User verifies OTP
4. JWT token received and stored
5. Automatic authentication on app reload

### Real-time Messaging
1. WebSocket connection established with JWT
2. Join chat rooms for real-time updates
3. Send/receive messages instantly
4. Connection status indicators

### Responsive Design
- Mobile-first approach
- Adaptive layout for different screen sizes
- Touch-friendly interface

## Troubleshooting

### Common Issues

1. **"Cannot find module" errors**
   - Run `npm install` to install dependencies
   - Make sure Node.js 18+ is installed

2. **Backend connection errors**
   - Ensure Go server is running on port 8080
   - Check CORS settings if needed

3. **WebSocket connection fails**
   - Verify JWT token is valid
   - Check WebSocket endpoint in browser dev tools

## Next Steps

- [ ] Add file upload for images/documents
- [ ] Implement push notifications
- [ ] Add emoji picker and stickers
- [ ] Create group chat management
- [ ] Add user profile settings
- [ ] Implement story/status features
- [ ] Add payment integration UI

## Contributing

1. Follow TypeScript best practices
2. Use Material-UI components consistently
3. Write type-safe code
4. Test WebSocket integration thoroughly
5. Ensure responsive design on all devices
