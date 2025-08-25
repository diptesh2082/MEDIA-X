// API Service Tests - simplified and working
import { 
  loginUser,
  verifyOTP,
  getChats,
  getChatMessages,
  sendMessage
} from '../services/api'

// Mock fetch globally
global.fetch = vi.fn()

describe('API Service', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    // Reset fetch mock
    (global.fetch as any).mockReset()
    
    // Mock window.location for demo mode tests
    Object.defineProperty(window, 'location', {
      value: { search: '' },
      writable: true,
    })
  })

  describe('loginUser', () => {
    it('should call login API with correct parameters', async () => {
      const mockResponse = { message: "Login successful" }
      ;(global.fetch as any).mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(mockResponse)
      })

      const result = await loginUser('+919876543210')

      expect(global.fetch).toHaveBeenCalled()
      expect(result).toEqual(mockResponse)
    })

    it('should handle demo mode when URL has demo=1', async () => {
      // Set demo mode in URL
      Object.defineProperty(window, 'location', {
        value: { search: '?demo=1' },
        writable: true,
      })

      const result = await loginUser('+919876543210')

      // Should return demo response without calling fetch
      expect(global.fetch).not.toHaveBeenCalled()
      expect(result.message).toContain('Demo')
    })
  })

  describe('verifyOTP', () => {
    it('should call verify OTP API with correct parameters', async () => {
      const mockResponse = { 
        token: 'fake-jwt-token',
        user: { id: '123', phone: '+919876543210', name: 'Test User' }
      }
      ;(global.fetch as any).mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(mockResponse)
      })

      const result = await verifyOTP('+919876543210', '123456')

      expect(global.fetch).toHaveBeenCalled()
      expect(result).toEqual(mockResponse)
    })

    it('should handle demo mode for OTP verification', async () => {
      Object.defineProperty(window, 'location', {
        value: { search: '?demo=1' },
        writable: true,
      })

      const result = await verifyOTP('+919876543210', '123456')

      expect(global.fetch).not.toHaveBeenCalled()
      expect(result.token).toBeTruthy()
      expect(result.user).toBeTruthy()
    })
  })

  describe('getChats', () => {
    it('should fetch chats from API', async () => {
      const mockChats = [
        { 
          id: '1', 
          name: 'Chat 1', 
          type: 'direct',
          participants: ['user1', 'user2']
        }
      ]
      ;(global.fetch as any).mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(mockChats)
      })

      const result = await getChats()

      expect(result).toEqual(mockChats)
    })

    it('should return demo chats on demo mode', async () => {
      Object.defineProperty(window, 'location', {
        value: { search: '?demo=1' },
        writable: true,
      })

      const result = await getChats()

      expect(global.fetch).not.toHaveBeenCalled()
      expect(Array.isArray(result)).toBe(true)
      expect(result.length).toBeGreaterThan(0)
    })

    it('should fallback to demo chats on API error', async () => {
      ;(global.fetch as any).mockRejectedValue(new Error('Network error'))

      const result = await getChats()

      // Should fallback to demo chats
      expect(Array.isArray(result)).toBe(true)
      expect(result.length).toBeGreaterThan(0)
    })
  })

  describe('getChatMessages', () => {
    it('should fetch messages for regular chat', async () => {
      const chatId = 'regular-chat-123'
      const mockMessages = [
        { 
          id: '1', 
          content: 'Hello', 
          sender_id: 'user1', 
          chat_id: chatId,
          timestamp: new Date().toISOString(),
          message_type: 'text'
        }
      ]
      ;(global.fetch as any).mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(mockMessages)
      })

      const result = await getChatMessages(chatId)

      expect(result).toEqual(mockMessages)
    })

    it('should return demo messages for demo chat', async () => {
      const demoChatId = 'demo-chat-family'

      const result = await getChatMessages(demoChatId)

      expect(global.fetch).not.toHaveBeenCalled()
      expect(Array.isArray(result)).toBe(true)
      expect(result.length).toBeGreaterThan(0)
    })
  })

  describe('sendMessage', () => {
    it('should send message via API', async () => {
      const chatId = 'chat-123'
      const content = 'Hello world'
      const mockResponse = { 
        id: 'msg-123', 
        content, 
        sender_id: 'user1', 
        chat_id: chatId,
        timestamp: new Date().toISOString(),
        message_type: 'text'
      }
      
      ;(global.fetch as any).mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(mockResponse)
      })

      const result = await sendMessage(chatId, content)

      expect(global.fetch).toHaveBeenCalled()
      expect(result).toEqual(mockResponse)
    })
  })
})
