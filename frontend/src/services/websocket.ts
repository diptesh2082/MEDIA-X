import { useEffect, useRef } from 'react'
import { useAuthStore } from '../store/authStore'
import { useChatStore } from '../store/chatStore'
import { Message } from '../types'

export function useWebSocket() {
  const socketRef = useRef<WebSocket | null>(null)
  const { token, isAuthenticated } = useAuthStore()
  const { addMessage, setConnected } = useChatStore()

  useEffect(() => {
    if (!isAuthenticated || !token) {
      if (socketRef.current) {
        socketRef.current.close()
        socketRef.current = null
        setConnected(false)
      }
      return
    }

    // Connect to native WebSocket server
    const wsUrl = `ws://localhost:8080/api/v1/ws?token=${token}`
    const socket = new WebSocket(wsUrl)

    socketRef.current = socket

    socket.onopen = () => {
      console.log('Connected to WebSocket server')
      setConnected(true)
    }

    socket.onclose = () => {
      console.log('Disconnected from WebSocket server')
      setConnected(false)
    }

    socket.onmessage = (event) => {
      try {
        const message: Message = JSON.parse(event.data)
        console.log('Received message:', message)
        addMessage(message)
      } catch (error) {
        console.error('Failed to parse WebSocket message:', error)
      }
    }

    socket.onerror = (error) => {
      console.error('WebSocket error:', error)
      setConnected(false)
    }

    // Cleanup on unmount
    return () => {
      socket.close()
      setConnected(false)
    }
  }, [isAuthenticated, token, addMessage, setConnected])

  const sendMessage = (chatId: string, content: string) => {
    if (socketRef.current && socketRef.current.readyState === WebSocket.OPEN) {
      const message = {
        type: 'send_message',
        chat_id: chatId,
        content,
        message_type: 'text',
      }
      socketRef.current.send(JSON.stringify(message))
    }
  }

  const joinChat = (chatId: string) => {
    if (socketRef.current && socketRef.current.readyState === WebSocket.OPEN) {
      const message = {
        type: 'join_chat',
        chat_id: chatId,
      }
      socketRef.current.send(JSON.stringify(message))
    }
  }

  const leaveChat = (chatId: string) => {
    if (socketRef.current && socketRef.current.readyState === WebSocket.OPEN) {
      const message = {
        type: 'leave_chat',
        chat_id: chatId,
      }
      socketRef.current.send(JSON.stringify(message))
    }
  }

  return {
    sendMessage,
    joinChat,
    leaveChat,
    isConnected: socketRef.current?.readyState === WebSocket.OPEN || false,
  }
}
