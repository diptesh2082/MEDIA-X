// Shared types for the Media-X application

export interface User {
  id: string
  phone: string
  name?: string
  created_at?: string
}

export interface Chat {
  id: string
  name: string
  type: 'direct' | 'group'
  participants: string[]
  last_message?: Message
  unread_count?: number
  created_at?: string
}

export interface Message {
  id: string
  content: string
  sender_id: string
  chat_id: string
  timestamp: string
  message_type: 'text' | 'image' | 'file' | 'voice'
  file_url?: string
  file_name?: string
  voice_duration?: number
  voice_url?: string
}

export interface LoginResponse {
  message: string
}

export interface VerifyOTPResponse {
  token: string
  user: User
}

export interface ApiError extends Error {
  status?: number
}
