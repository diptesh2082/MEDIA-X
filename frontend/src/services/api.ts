import { User, Chat, Message, LoginResponse, VerifyOTPResponse } from '../types'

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
  const token = localStorage.getItem('token')
  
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
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      throw new ApiError(
        errorData.error || `HTTP error! status: ${response.status}`,
        response.status
      )
    }

    return await response.json()
  } catch (error) {
    if (error instanceof ApiError) {
      throw error
    }
    throw new ApiError('Network error or server unavailable')
  }
}

// Auth API
export async function loginUser(phone: string): Promise<LoginResponse> {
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
  
  return apiRequest<VerifyOTPResponse>('/auth/verify-otp', {
    method: 'POST',
    body: JSON.stringify({ 
      country_code: countryCode, 
      phone_number: phoneNumber, 
      otp: cleanOTP 
    }),
  })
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
  return apiRequest<Chat[]>('/chats/')
}

export async function createChat(name: string, type: 'direct' | 'group', participants: string[]): Promise<Chat> {
  return apiRequest<Chat>('/chats/', {
    method: 'POST',
    body: JSON.stringify({ name, type, participants }),
  })
}

export async function getChatMessages(chatId: string): Promise<Message[]> {
  return apiRequest<Message[]>(`/messages/chat/${chatId}`)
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
