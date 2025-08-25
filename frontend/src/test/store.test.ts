import { useAuthStore } from '../store/authStore'
import { useChatStore } from '../store/chatStore'

// Mock localStorage
const localStorageMock = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
}

Object.defineProperty(window, 'localStorage', {
  value: localStorageMock,
  writable: true,
})

describe('AuthStore', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    // Reset store state
    useAuthStore.getState().logout()
  })

  it('initializes with correct default state', () => {
    const state = useAuthStore.getState()
    
    expect(state.user).toBeNull()
    expect(state.token).toBeNull()
    expect(state.isAuthenticated).toBe(false)
  })

  it('handles token setting correctly', () => {
    const mockToken = 'fake-jwt-token'

    useAuthStore.getState().setToken(mockToken)

    const state = useAuthStore.getState()
    expect(state.token).toBe(mockToken)
    expect(state.isAuthenticated).toBe(true)
    expect(localStorageMock.setItem).toHaveBeenCalledWith('token', mockToken)
  })

  it('handles user setting correctly', () => {
    const mockUser = {
      id: '123',
      phone: '+919876543210',
      name: 'John Doe'
    }

    useAuthStore.getState().setUser(mockUser)

    const state = useAuthStore.getState()
    expect(state.user).toEqual(mockUser)
  })

  it('handles logout correctly', () => {
    // First set token and user
    const mockUser = { id: '123', phone: '+919876543210', name: 'Test User' }
    const mockToken = 'fake-jwt-token'
    useAuthStore.getState().setToken(mockToken)
    useAuthStore.getState().setUser(mockUser)

    // Then logout
    useAuthStore.getState().logout()

    const state = useAuthStore.getState()
    expect(state.user).toBeNull()
    expect(state.token).toBeNull()
    expect(state.isAuthenticated).toBe(false)
    expect(localStorageMock.removeItem).toHaveBeenCalledWith('token')
  })
})

describe('ChatStore', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    // Reset store state  
    useChatStore.setState({
      chats: [],
      messages: {},
      selectedChatId: null,
      isConnected: false
    })
  })

  it('initializes with correct default state', () => {
    const state = useChatStore.getState()
    
    expect(state.chats).toEqual([])
    expect(state.selectedChatId).toBeNull()
    expect(state.isConnected).toBe(false)
    expect(state.messages).toEqual({})
  })

  it('handles setting chats correctly', () => {
    const mockChats = [
      { 
        id: '1', 
        name: 'Chat 1', 
        type: 'direct' as const,
        participants: ['user1', 'user2']
      },
      { 
        id: '2', 
        name: 'Chat 2', 
        type: 'group' as const,
        participants: ['user1', 'user2', 'user3']
      }
    ]

    useChatStore.getState().setChats(mockChats)

    const state = useChatStore.getState()
    expect(state.chats).toEqual(mockChats)
  })

  it('handles setting selected chat correctly', () => {
    const chatId = 'chat-123'

    useChatStore.getState().setSelectedChatId(chatId)

    const state = useChatStore.getState()
    expect(state.selectedChatId).toBe(chatId)
  })

  it('handles setting messages correctly', () => {
    const chatId = 'chat-123'
    const mockMessages = [
      { 
        id: '1', 
        content: 'Hello', 
        sender_id: 'user1', 
        chat_id: chatId,
        timestamp: new Date().toISOString(),
        message_type: 'text' as const
      },
      { 
        id: '2', 
        content: 'Hi', 
        sender_id: 'user2', 
        chat_id: chatId,
        timestamp: new Date().toISOString(),
        message_type: 'text' as const
      }
    ]

    useChatStore.getState().setMessages(chatId, mockMessages)

    const state = useChatStore.getState()
    expect(state.messages[chatId]).toEqual(mockMessages)
  })

  it('handles adding new message correctly', () => {
    const chatId = 'chat-123'
    const existingMessages = [
      { 
        id: '1', 
        content: 'Hello', 
        sender_id: 'user1', 
        chat_id: chatId,
        timestamp: new Date().toISOString(),
        message_type: 'text' as const
      }
    ]
    const newMessage = { 
      id: '2', 
      content: 'Hi', 
      sender_id: 'user2', 
      chat_id: chatId,
      timestamp: new Date().toISOString(),
      message_type: 'text' as const
    }

    useChatStore.getState().setMessages(chatId, existingMessages)
    useChatStore.getState().addMessage(newMessage)

    const state = useChatStore.getState()
    expect(state.messages[chatId]).toHaveLength(2)
    expect(state.messages[chatId][1]).toEqual(newMessage)
  })

  it('handles connection state correctly', () => {
    useChatStore.getState().setConnected(true)
    expect(useChatStore.getState().isConnected).toBe(true)

    useChatStore.getState().setConnected(false)
    expect(useChatStore.getState().isConnected).toBe(false)
  })

  it('handles adding new chat correctly', () => {
    const newChat = {
      id: 'new-chat',
      name: 'New Chat',
      type: 'direct' as const,
      participants: ['user1', 'user2']
    }

    useChatStore.getState().addChat(newChat)

    const state = useChatStore.getState()
    expect(state.chats).toHaveLength(1)
    expect(state.chats[0]).toEqual(newChat)
  })
})
