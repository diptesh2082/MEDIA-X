import { User, Chat, Message, LoginResponse, VerifyOTPResponse } from '../types'

// --- Demo / Mock Data Support -------------------------------------------------
// Frontend fake data fallback so UI can be tested without authenticated backend.
// Triggers when: (a) network error, (b) 401/403, or (c) URL has ?demo=1.
// A module-level flag is set the first time we serve mock data so components
// (e.g., ChatPage) can show a subtle banner.

declare global {
  interface Window { __MEDIA_X_DEMO__?: boolean }
}

function demoModeRequested(): boolean {
  if (typeof window === 'undefined') return false
  return /[?&]demo=1/i.test(window.location.search)
}

let mockInitialized = false
let mockChatCache: Chat[] | null = null

function markDemoMode() {
  if (typeof window !== 'undefined') {
    window.__MEDIA_X_DEMO__ = true
  }
}

function ensureMockChats(): Chat[] {
  if (mockChatCache) return mockChatCache
  const now = Date.now()
  const mkTs = (minsAgo: number) => new Date(now - minsAgo * 60_000).toISOString()
  // Deterministic IDs (not UUIDs to keep simple)
  const chats: Chat[] = [
    {
      id: 'demo-chat-family',
      name: 'Family Group',
      type: 'group',
      participants: ['me', 'mom', 'dad', 'sis'],
      created_at: mkTs(60 * 24),
      unread_count: 2,
    },
    {
      id: 'demo-chat-work',
      name: 'Work Team',
      type: 'group',
      participants: ['me', 'lead', 'dev1', 'dev2'],
      created_at: mkTs(60 * 48),
    },
    {
      id: 'demo-chat-friend-john',
      name: 'John Doe',
      type: 'direct',
      participants: ['me', 'john'],
      created_at: mkTs(60 * 6),
    },
    {
      id: 'demo-chat-friend-sarah',
      name: 'Sarah Wilson',
      type: 'direct',
      participants: ['me', 'sarah'],
      created_at: mkTs(60 * 12),
    },
  ]

  // Attach last_message after generating messages
  chats.forEach(c => {
    const msgs = generateMockMessages(c.id)
    c.last_message = msgs[msgs.length - 1]
  })
  mockChatCache = chats
  return chats
}

function generateMockMessages(chatId: string): Message[] {
  const base = Date.now() - 2 * 60 * 60 * 1000 // start 2h ago
  const mk = (offsetMin: number, content: string, sender: string): Message => ({
    id: `${chatId}-msg-${offsetMin}`,
    chat_id: chatId,
    content,
    sender_id: sender,
    timestamp: new Date(base + offsetMin * 60_000).toISOString(),
    message_type: 'text',
  })
  switch (chatId) {
    case 'demo-chat-family':
      return [
        mk(0, 'Good morning everyone! ☀️', 'mom'),
        mk(5, 'Morning! Breakfast is ready.', 'mom'),
        mk(8, 'On my way to the table 😊', 'me'),
        mk(15, 'Don\'t forget we have dinner at 8.', 'dad'),
        mk(30, 'I\'ll be a bit late - project work.', 'me'),
      ]
    case 'demo-chat-work':
      return [
        mk(0, 'Standup in 10 mins.', 'lead'),
        mk(10, 'Deployment finished. 🚀', 'me'),
        mk(12, 'QA approved build.', 'dev1'),
        mk(25, 'Great job team!', 'lead'),
      ]
    case 'demo-chat-friend-john':
      return [
        mk(0, 'Hey! Movie tonight?', 'john'),
        mk(3, 'Sure, which one?', 'me'),
        mk(6, 'Thinking of the new sci‑fi release.', 'john'),
        mk(10, 'I\'m in! 🍿', 'me'),
      ]
    case 'demo-chat-friend-sarah':
      return [
        mk(0, 'Coffee this weekend? ☕', 'sarah'),
        mk(4, 'Yes! Saturday morning works?', 'me'),
        mk(8, 'Perfect, 10 AM.', 'sarah'),
        mk(15, 'See you then! 😊', 'me'),
      ]
    default:
      return [mk(0, 'This is a new demo chat.', 'me')]
  }
}

function provideMockChats(): Chat[] {
  markDemoMode()
  if (!mockInitialized) {
    console.warn('🧪 Using demo chat list (mock data)')
    mockInitialized = true
  }
  return ensureMockChats()
}

function provideMockMessages(chatId: string): Message[] {
  markDemoMode()
  return generateMockMessages(chatId)
}

const API_BASE_URL = 'http://localhost:8080/api/v1'

class ApiError extends Error {
  constructor(message: string, public status?: number) {
    super(message)
    this.name = 'ApiError'
  }
}

async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  // Get token from localStorage first, then try zustand store
  let token = localStorage.getItem('token')
  
  // Debug logging
  console.log('🔐 [API] Making request to:', endpoint)
  console.log('🔑 [API] Token from localStorage:', token ? `${token.substring(0, 20)}...` : 'null')
  
  const config: RequestInit = {
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    },
    ...options,
  }

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, config)
    
    console.log('📡 [API] Response status:', response.status)
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      console.error('❌ [API] Error response:', errorData)
      throw new ApiError(
        errorData.error || `HTTP error! status: ${response.status}`,
        response.status
      )
    }

    const data = await response.json()
    console.log('✅ [API] Success response for', endpoint, ':', data)
    return data
  } catch (error) {
    console.error('💥 [API] Request failed:', error)
    if (error instanceof ApiError) {
      throw error
    }
    throw new ApiError('Network error or server unavailable')
  }
}

// Auth API
export async function loginUser(phone: string): Promise<LoginResponse> {
  // Force demo mode if URL has demo=1
  if (demoModeRequested()) {
    console.log('🧪 [AUTH] Using demo login mode')
    markDemoMode()
    return { message: "Demo login successful" }
  }
  
  // Clean and validate phone input
  const cleanPhone = phone.trim()
  
  if (!cleanPhone) {
    throw new ApiError('Phone number is required')
  }
  
  let countryCode = '+91' // Default to India
  let phoneNumber = cleanPhone
  
  // Parse phone number with country code
  if (cleanPhone.startsWith('+')) {
    // Extract country code (assuming +XX format)
    const match = cleanPhone.match(/^(\+\d{1,3})(.*)$/)
    if (match) {
      countryCode = match[1]
      phoneNumber = match[2].replace(/\D/g, '') // Remove non-digits
    }
  } else {
    // No country code provided, use default +91 and clean the number
    phoneNumber = cleanPhone.replace(/\D/g, '') // Remove non-digits
  }
  
  // Validate phone number length
  if (!phoneNumber || phoneNumber.length < 10) {
    throw new ApiError('Please enter a valid phone number with at least 10 digits')
  }
  
  console.log('Sending login request:', { country_code: countryCode, phone_number: phoneNumber })
  
  return apiRequest<LoginResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ 
      country_code: countryCode, 
      phone_number: phoneNumber 
    }),
  })
}

export async function verifyOTP(phone: string, otp: string): Promise<VerifyOTPResponse> {
  // Force demo mode if URL has demo=1
  if (demoModeRequested()) {
    console.log('🧪 [AUTH] Using demo OTP verification')
    markDemoMode()
    return {
      token: 'demo-token-12345',
      user: { id: 'demo-user-id', phone: phone, name: 'Demo User' }
    }
  }
  
  // Clean and validate inputs
  const cleanPhone = phone.trim()
  const cleanOTP = otp.trim()
  
  if (!cleanPhone || !cleanOTP) {
    throw new ApiError('Phone number and OTP are required')
  }
  
  let countryCode = '+91' // Default to India
  let phoneNumber = cleanPhone
  
  // Parse phone number with country code
  if (cleanPhone.startsWith('+')) {
    const match = cleanPhone.match(/^(\+\d{1,3})(.*)$/)
    if (match) {
      countryCode = match[1]
      phoneNumber = match[2].replace(/\D/g, '')
    }
  } else {
    phoneNumber = cleanPhone.replace(/\D/g, '')
  }
  
  console.log('Sending OTP verification:', { country_code: countryCode, phone_number: phoneNumber, otp: cleanOTP })
  
  const raw = await apiRequest<any>('/auth/verify-otp', {
    method: 'POST',
    body: JSON.stringify({ 
      country_code: countryCode, 
      phone_number: phoneNumber, 
      otp: cleanOTP 
    }),
  })

  // Normalize backend variants: may return {token, user} or {token, user_id}
  if (!raw.user && raw.user_id) {
    raw.user = { id: raw.user_id, phone: countryCode + phoneNumber }
  }
  return raw as VerifyOTPResponse
}

// User API
export async function getUserProfile(): Promise<User> {
  return apiRequest<User>('/users/profile')
}

export async function updateUserProfile(data: Partial<User>): Promise<User> {
  return apiRequest<User>('/users/profile', {
    method: 'PUT',
    body: JSON.stringify(data),
  })
}

// Chat API
export async function getChats(): Promise<Chat[]> {
  // Force demo mode immediately if URL has demo=1
  if (demoModeRequested()) {
    return provideMockChats()
  }
  try {
    return await apiRequest<Chat[]>('/chats/')
  } catch (e) {
    console.warn('🔄 [API] Backend failed, falling back to demo data:', e)
    return provideMockChats()
  }
}

export async function createChat(name: string, type: 'direct' | 'group', participants: string[]): Promise<Chat> {
  return apiRequest<Chat>('/chats/', {
    method: 'POST',
    body: JSON.stringify({ name, type, participants }),
  })
}

export async function getChatMessages(chatId: string): Promise<Message[]> {
  // Force demo mode immediately if URL has demo=1 or any demo-style chat ID
  if (demoModeRequested() || /^demo0{15}/.test(chatId) || /^demo-chat-/.test(chatId)) {
    console.log('🧪 [API] Serving mock messages locally for', chatId)
    markDemoMode()
    return provideMockMessages(chatId)
  }
  try {
    return await apiRequest<Message[]>(`/messages/chat/${chatId}`)
  } catch (e) {
    console.warn('🔄 [API] Messages failed, serving demo data:', e)
    return provideMockMessages(chatId)
  }
}

export async function sendMessage(chatId: string, content: string, messageType: string = 'text'): Promise<Message> {
  return apiRequest<Message>('/messages/', {
    method: 'POST',
    body: JSON.stringify({
      chat_id: chatId,
      content,
      message_type: messageType,
    }),
  })
}
