import React, { useState, useEffect, useRef } from 'react'
import { useAuthStore } from '../store/authStore'
import { useChatStore } from '../store/chatStore'
import { getChats, getChatMessages, sendMessage } from '../services/api'
import FileUpload from '../components/FileUpload'
import EmojiPicker from '../components/EmojiPicker'
import MessageReactions from '../components/MessageReactions'
import DarkModeToggle from '../components/DarkModeToggle'
import MessageSearch from '../components/MessageSearch'
import GroupManager from '../components/GroupManager'
import VoiceRecorder from '../components/VoiceRecorder'
import VoiceMessage from '../components/VoiceMessage'
import './SimpleChat.css'

interface Message {
  id: string
  sender_id: string
  content: string
  timestamp: string
  message_type: 'text' | 'image' | 'file' | 'voice'
  chat_id: string
  file_url?: string
  file_name?: string
  voice_duration?: number
  voice_url?: string
  reactions?: Array<{
    emoji: string
    count: number
    users: string[]
    reacted: boolean
  }>
}

const SimpleChat = () => {
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [isTyping, setIsTyping] = useState(false)
  const [userTyping, setUserTyping] = useState('')
  const [typingTimeout, setTypingTimeout] = useState<NodeJS.Timeout | null>(null)
  const [showGroupManager, setShowGroupManager] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  
  const { user, logout } = useAuthStore()
  const { 
    chats, 
    messages, 
    selectedChatId, 
    setChats, 
    setMessages, 
    setSelectedChatId,
    addMessage 
  } = useChatStore()

  useEffect(() => {
    loadChats()
  }, [])

  useEffect(() => {
    if (selectedChatId) {
      loadMessages(selectedChatId)
    }
  }, [selectedChatId])

  useEffect(() => {
    scrollToBottom()
  }, [messages, selectedChatId])

  const loadChats = async () => {
    try {
      const chatList = await getChats()
      setChats(chatList)
      if (chatList.length > 0 && !selectedChatId) {
        setSelectedChatId(chatList[0].id)
      }
    } catch (error) {
      console.error('Failed to load chats:', error)
    }
  }

  const loadMessages = async (chatId: string) => {
    try {
      const chatMessages = await getChatMessages(chatId)
      setMessages(chatId, chatMessages)
    } catch (error) {
      console.error('Failed to load messages:', error)
    }
  }

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!message.trim() || !selectedChatId || loading) return

    setLoading(true)
    const messageContent = message.trim()
    setMessage('')

    // Clear typing indicator
    if (typingTimeout) {
      clearTimeout(typingTimeout)
      setTypingTimeout(null)
    }

    try {
      const newMessage = await sendMessage(selectedChatId, messageContent)
      addMessage(newMessage)
    } catch (error) {
      console.error('Failed to send message:', error)
      // Add message locally for demo mode
      const localMessage: Message = {
        id: Date.now().toString(),
        sender_id: user?.id || 'demo',
        content: messageContent,
        timestamp: new Date().toISOString(),
        message_type: 'text',
        chat_id: selectedChatId,
        reactions: []
      }
      addMessage(localMessage)

      // Simulate typing and response for demo
      setIsTyping(true)
      setUserTyping('Demo User')
      setTimeout(() => {
        setIsTyping(false)
        setUserTyping('')
        const response: Message = {
          id: (Date.now() + 1).toString(),
          sender_id: 'demo-user',
          content: getRandomResponse(),
          timestamp: new Date().toISOString(),
          message_type: 'text',
          chat_id: selectedChatId,
          reactions: []
        }
        addMessage(response)
      }, 1500)
    }
    
    setLoading(false)
  }

  const handleFileSelect = async (file: File, type: 'image' | 'file') => {
    if (!selectedChatId) return

    // Create a simple URL for demo purposes
    const fileUrl = URL.createObjectURL(file)
    
    const fileMessage: Message = {
      id: Date.now().toString(),
      sender_id: user?.id || 'demo',
      content: type === 'image' ? '📷 Image' : `📎 ${file.name}`,
      timestamp: new Date().toISOString(),
      message_type: type,
      chat_id: selectedChatId,
      file_url: fileUrl,
      file_name: file.name,
      reactions: []
    }

    addMessage(fileMessage)
    
    // Simulate response
    setTimeout(() => {
      const response: Message = {
        id: (Date.now() + 1).toString(),
        sender_id: 'demo-user',
        content: type === 'image' ? 'Nice photo! 📸' : 'Thanks for sharing the file! 📎',
        timestamp: new Date().toISOString(),
        message_type: 'text',
        chat_id: selectedChatId,
        reactions: []
      }
      addMessage(response)
    }, 1000)
  }

  const handleVoiceMessage = async (audioBlob: Blob, duration: number) => {
    if (!selectedChatId) return

    // Create a temporary URL for the audio blob
    const audioUrl = URL.createObjectURL(audioBlob)
    
    // Create voice message
    const voiceMessage: Message = {
      id: `voice-${Date.now()}`,
      sender_id: user?.id || 'demo',
      content: 'Voice message',
      timestamp: new Date().toISOString(),
      message_type: 'voice',
      chat_id: selectedChatId,
      voice_duration: duration,
      voice_url: audioUrl
    }

    // Add message to store
    addMessage(voiceMessage)

    // Simulate server response (in real app, upload the audio blob to server)
    setTimeout(() => {
      const response: Message = {
        id: `voice-reply-${Date.now()}`,
        sender_id: 'demo-user',
        content: 'Nice voice message! 🎤',
        timestamp: new Date().toISOString(),
        message_type: 'text',
        chat_id: selectedChatId,
        reactions: []
      }
      addMessage(response)
    }, 1500)
  }

  const handleEmojiSelect = (emoji: string) => {
    setMessage(prev => prev + emoji)
  }

  const handleMessageReaction = (messageId: string, emoji: string) => {
    // For demo purposes, just add/toggle the reaction locally
    const currentMessages = getCurrentMessages()
    const updatedMessages = currentMessages.map(msg => {
      if (msg.id === messageId) {
        const reactions = (msg as any).reactions || []
        const existingReaction = reactions.find((r: any) => r.emoji === emoji)
        
        if (existingReaction) {
          // Toggle reaction
          const userIndex = existingReaction.users.indexOf(user?.name || 'You')
          if (userIndex > -1) {
            // Remove reaction
            existingReaction.users.splice(userIndex, 1)
            existingReaction.count--
            existingReaction.reacted = false
            if (existingReaction.count === 0) {
              return {
                ...msg,
                reactions: reactions.filter((r: any) => r.emoji !== emoji)
              } as any
            }
          } else {
            // Add reaction
            existingReaction.users.push(user?.name || 'You')
            existingReaction.count++
            existingReaction.reacted = true
          }
        } else {
          // New reaction
          reactions.push({
            emoji,
            count: 1,
            users: [user?.name || 'You'],
            reacted: true
          })
        }
        
        return { ...msg, reactions } as any
      }
      return msg
    })
    
    setMessages(selectedChatId, updatedMessages)
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setMessage(e.target.value)
    
    // Simulate typing indicator for demo
    if (!isTyping && e.target.value.length > 0) {
      setUserTyping('You')
      
      // Clear existing timeout
      if (typingTimeout) {
        clearTimeout(typingTimeout)
      }
      
      // Set new timeout to clear typing indicator
      const timeout = setTimeout(() => {
        setUserTyping('')
      }, 2000)
      
      setTypingTimeout(timeout)
    }
  }

  const getRandomResponse = () => {
    const responses = [
      "That's interesting! Tell me more.",
      "I totally agree with you!",
      "Hmm, let me think about that.",
      "Sounds good to me!",
      "That's a great idea!",
      "I see what you mean.",
      "Thanks for sharing that!"
    ]
    return responses[Math.floor(Math.random() * responses.length)]
  }

  const getCurrentMessages = () => {
    if (!selectedChatId) return []
    return messages[selectedChatId] || []
  }

  const getSelectedChat = () => {
    if (!selectedChatId) return null
    return chats.find(chat => chat.id === selectedChatId)
  }

  const formatTime = (timestamp: string) => {
    return new Date(timestamp).toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    })
  }

  const getSenderName = (senderId: string) => {
    if (senderId === user?.id || senderId === 'me') return 'You'
    const selectedChat = getSelectedChat()
    if (selectedChat?.name && selectedChat.type === 'direct') {
      return selectedChat.name
    }
    return senderId.charAt(0).toUpperCase() + senderId.slice(1)
  }

  const handleLogout = () => {
    logout()
  }

  const handleSearchResultSelect = async (chatId: string, messageId: string) => {
    console.log('Search result selected:', { chatId, messageId })
    
    // Set the selected chat if different
    if (chatId !== selectedChatId) {
      setSelectedChatId(chatId)
      // Load messages for the new chat
      await loadMessages(chatId)
    }
    
    // Wait a bit for the messages to render, then scroll to the message
    setTimeout(() => {
      const messageElement = document.getElementById(`message-${messageId}`)
      console.log('Looking for message element:', `message-${messageId}`, messageElement)
      
      if (messageElement) {
        // Scroll to the message
        messageElement.scrollIntoView({ 
          behavior: 'smooth', 
          block: 'center',
          inline: 'nearest'
        })
        
        // Add highlighting
        messageElement.classList.add('highlighted-message')
        setTimeout(() => {
          messageElement.classList.remove('highlighted-message')
        }, 3000)
      } else {
        // If message not found, scroll to bottom and show a notification
        console.log('Message not found, scrolling to bottom')
        scrollToBottom()
        
        // Show a temporary message indicator
        const notification = document.createElement('div')
        notification.textContent = `Message not found in current view`
        notification.style.cssText = `
          position: fixed;
          top: 20px;
          right: 20px;
          background: var(--border-focus);
          color: white;
          padding: 12px 20px;
          border-radius: 8px;
          z-index: 1000;
          box-shadow: 0 4px 12px rgba(0,0,0,0.15);
          max-width: 300px;
          font-size: 0.9rem;
        `
        document.body.appendChild(notification)
        setTimeout(() => {
          document.body.removeChild(notification)
        }, 3000)
      }
    }, 200) // Slightly longer timeout to ensure messages are rendered
  }

  return (
    <div className="simple-chat">
      {/* Header */}
      <div className="chat-header">
        <div className="header-left">
          <h1>Media-X</h1>
          <span className="user-name">Welcome, {user?.name || 'User'}</span>
        </div>
        <div className="header-right">
          <MessageSearch onResultSelect={handleSearchResultSelect} />
          <button 
            onClick={() => setShowGroupManager(true)} 
            className="group-manager-btn"
            title="Manage Groups"
          >
            👥 Groups
          </button>
          <DarkModeToggle />
          <button onClick={handleLogout} className="logout-btn">
            Logout
          </button>
        </div>
      </div>

      <div className="chat-container">
        {/* Sidebar */}
        <div className="chat-sidebar">
          <div className="sidebar-header">
            <h3>Chats</h3>
          </div>
          <div className="chat-list">
            {chats.map(chat => (
              <div
                key={chat.id}
                className={`chat-item ${selectedChatId === chat.id ? 'selected' : ''} ${Math.random() > 0.7 ? 'online' : ''}`}
                onClick={() => setSelectedChatId(chat.id)}
              >
                <div className="chat-avatar">
                  {chat.type === 'group' ? '👥' : '👤'}
                </div>
                <div className="chat-info">
                  <div className="chat-name">{chat.name}</div>
                  <div className="chat-last-message">
                    {chat.last_message?.content || 'No messages yet'}
                  </div>
                </div>
                <div className="chat-meta">
                  <div className="chat-time">
                    {chat.last_message ? formatTime(chat.last_message.timestamp) : ''}
                  </div>
                  {chat.unread_count && chat.unread_count > 0 && (
                    <div className="chat-notification">{chat.unread_count}</div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Main Chat Area */}
        <div className="chat-main">
          {selectedChatId ? (
            <>
              {/* Chat Header */}
              <div className="chat-main-header">
                <div className="chat-user-info">
                  <div className="chat-user-avatar">
                    {getSelectedChat()?.type === 'group' ? '👥' : '👤'}
                  </div>
                  <div>
                    <div className="chat-user-name">
                      {getSelectedChat()?.name || 'Unknown'}
                    </div>
                    <div className="chat-user-status">
                      {window.__MEDIA_X_DEMO__ ? 'Demo Mode' : 'Online'}
                    </div>
                  </div>
                </div>
              </div>

              {/* Messages */}
              <div className="messages-container">
                {getCurrentMessages().map(msg => (
                  <div
                    key={msg.id}
                    id={`message-${msg.id}`}
                    className={`message ${msg.sender_id === user?.id || msg.sender_id === 'me' ? 'message-sent' : 'message-received'}`}
                  >
                    <div className="message-bubble">
                      {msg.message_type === 'image' && (msg as any).file_url && (
                        <div className="message-image">
                          <img 
                            src={(msg as any).file_url} 
                            alt="Shared image"
                            style={{ maxWidth: '200px', maxHeight: '200px', borderRadius: '8px' }}
                          />
                        </div>
                      )}
                      {msg.message_type === 'file' && (msg as any).file_name && (
                        <div className="message-file">
                          <div className="file-icon">📎</div>
                          <div className="file-info">
                            <div className="file-name">{(msg as any).file_name}</div>
                            <div className="file-size">Click to download</div>
                          </div>
                        </div>
                      )}
                      
                      {/* Message Content */}
                      {msg.message_type === 'voice' ? (
                        <VoiceMessage 
                          audioUrl={msg.voice_url}
                          duration={msg.voice_duration || 0}
                          isSent={msg.sender_id === (user?.id || 'demo')}
                        />
                      ) : (
                        <div className="message-content">{msg.content}</div>
                      )}
                      
                      <div className="message-time">{formatTime(msg.timestamp)}</div>
                    </div>
                    
                    {/* Message Reactions */}
                    <MessageReactions
                      messageId={msg.id}
                      reactions={(msg as any).reactions || []}
                      onReact={handleMessageReaction}
                      currentUserId={user?.id || 'demo'}
                    />
                  </div>
                ))}
                
                {/* Typing Indicator */}
                {(isTyping || userTyping) && (
                  <div className="message message-received typing-indicator">
                    <div className="message-content">
                      <div className="typing-info">
                        <span className="typing-user">
                          {userTyping || 'Someone'}
                        </span>
                        <span className="typing-text">is typing</span>
                        <div className="typing-dots">
                          <span></span>
                          <span></span>
                          <span></span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Message Input */}
              <form onSubmit={handleSendMessage} className="message-input-form">
                <div className="message-input-container">
                  <FileUpload 
                    onFileSelect={handleFileSelect}
                    disabled={loading}
                  />
                  
                  <input
                    type="text"
                    placeholder="Type a message..."
                    value={message}
                    onChange={handleInputChange}
                    className="message-input"
                    disabled={loading}
                  />
                  
                  <EmojiPicker 
                    onEmojiSelect={handleEmojiSelect}
                    disabled={loading}
                  />
                  
                  <VoiceRecorder 
                    onVoiceMessage={handleVoiceMessage}
                    disabled={loading}
                  />
                  
                  <button 
                    type="submit" 
                    className="send-btn" 
                    disabled={!message.trim() || loading}
                  >
                    {loading ? 'Sending...' : 'Send'}
                  </button>
                </div>
              </form>
            </>
          ) : (
            <div className="no-chat-selected">
              <div className="icon">💬</div>
              <h3>Welcome to Media-X</h3>
              <p>Select a chat to start messaging or create a new group to get started</p>
              {window.__MEDIA_X_DEMO__ && (
                <div className="demo-mode">
                  🧪 Running in Demo Mode - All features available for testing
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Group Manager Modal */}
      {showGroupManager && (
        <GroupManager 
          onClose={() => setShowGroupManager(false)}
          onGroupCreated={(group) => {
            console.log('Group created:', group)
            // Optionally refresh chats or add to chat list
          }}
        />
      )}
    </div>
  )
}

export default SimpleChat
