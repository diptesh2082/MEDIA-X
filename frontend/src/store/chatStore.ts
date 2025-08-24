import { create } from 'zustand'
import { Chat, Message } from '../types'

interface ChatState {
  chats: Chat[]
  messages: Record<string, Message[]>
  selectedChatId: string | null
  isConnected: boolean
  setChats: (chats: Chat[]) => void
  addChat: (chat: Chat) => void
  setMessages: (chatId: string, messages: Message[]) => void
  addMessage: (message: Message) => void
  setSelectedChatId: (chatId: string | null) => void
  setConnected: (connected: boolean) => void
}

export const useChatStore = create<ChatState>((set) => ({
  chats: [],
  messages: {},
  selectedChatId: null,
  isConnected: false,
  setChats: (chats) => set({ chats }),
  addChat: (chat) => set((state) => ({ 
    chats: [...state.chats, chat] 
  })),
  setMessages: (chatId, messages) => set((state) => ({
    messages: { ...state.messages, [chatId]: messages }
  })),
  addMessage: (message) => set((state) => ({
    messages: {
      ...state.messages,
      [message.chat_id]: [
        ...(state.messages[message.chat_id] || []),
        message
      ]
    }
  })),
  setSelectedChatId: (chatId) => set({ selectedChatId: chatId }),
  setConnected: (connected) => set({ isConnected: connected }),
}))
