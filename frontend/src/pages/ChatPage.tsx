import { useState, useEffect, useRef } from 'react'
import {
  Box,
  Grid,
  Paper,
  Typography,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Avatar,
  TextField,
  Button,
  AppBar,
  Toolbar,
  IconButton,
  Badge,
} from '@mui/material'
import {
  Send as SendIcon,
  Logout as LogoutIcon,
  Add as AddIcon,
} from '@mui/icons-material'
import { useAuthStore } from '../store/authStore'
import { useChatStore } from '../store/chatStore'
import { useWebSocket } from '../services/websocket'
import { getChats, getChatMessages } from '../services/api'
import ParallaxBackground from '../components/ParallaxBackground'
import FloatingCard from '../components/FloatingCard'

function ChatPage() {
  const [messageInput, setMessageInput] = useState('')
  const [loading, setLoading] = useState(true)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  
  const { user, logout } = useAuthStore()
  const {
    chats,
    messages,
    selectedChatId,
    isConnected,
    setChats,
    setMessages,
    setSelectedChatId,
  } = useChatStore()
  
  const { sendMessage: sendWebSocketMessage, joinChat, leaveChat } = useWebSocket()

  // Scroll to bottom of messages safely
  const scrollToBottom = () => {
    try {
      if (messagesEndRef.current) {
        messagesEndRef.current.scrollIntoView({ behavior: 'smooth' })
      }
    } catch (error) {
      console.warn('Scroll error caught:', error)
    }
  }

  // Load chats on component mount
  useEffect(() => {
    const loadChats = async () => {
      try {
        console.log('🚀 [ChatPage] Loading chats...')
        
        // Ensure token exists before making API call
        const token = localStorage.getItem('token')
        if (!token) {
          console.warn('⚠️ [ChatPage] No token found, waiting...')
          setTimeout(() => loadChats(), 500)
          return
        }
        
        console.log('🔑 [ChatPage] Token found, making API call')
        const chatsData = await getChats()
        console.log('✅ [ChatPage] Loaded chats:', chatsData.length, 'chats')
        console.log('📋 [ChatPage] Chat data:', chatsData)
        setChats(chatsData)
      } catch (error) {
        console.error('❌ [ChatPage] Failed to load chats:', error)
      } finally {
        setLoading(false)
      }
    }

    // Add a small delay to ensure token is set after authentication
    setTimeout(loadChats, 100)
  }, [setChats])

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    scrollToBottom()
  }, [messages, selectedChatId])

  // Load messages when chat is selected
  useEffect(() => {
    if (selectedChatId) {
      const loadMessages = async () => {
        try {
          const messagesData = await getChatMessages(selectedChatId)
          setMessages(selectedChatId, messagesData)
          joinChat(selectedChatId)
        } catch (error) {
          console.error('Failed to load messages:', error)
        }
      }

      loadMessages()

      return () => {
        leaveChat(selectedChatId)
      }
    }
  }, [selectedChatId, setMessages, joinChat, leaveChat])

  const handleChatSelect = (chatId: string) => {
    setSelectedChatId(chatId)
  }

  const handleSendMessage = () => {
    if (messageInput.trim() && selectedChatId) {
      sendWebSocketMessage(selectedChatId, messageInput.trim())
      setMessageInput('')
    }
  }

  const handleKeyPress = (event: React.KeyboardEvent) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      handleSendMessage()
    }
  }

  const selectedChat = chats.find(chat => chat.id === selectedChatId)
  const chatMessages = selectedChatId ? messages[selectedChatId] || [] : []

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="100vh">
        <Typography>Loading chats...</Typography>
      </Box>
    )
  }

  const demoMode = (typeof window !== 'undefined' && (window as any).__MEDIA_X_DEMO__) || /[?&]demo=1/i.test(typeof window !== 'undefined' ? window.location.search : '')

  return (
    <ParallaxBackground variant="chat">
      <Box sx={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
        {demoMode && (
          <Box sx={{
            position: 'fixed',
            top: 8,
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 2000,
            background: 'linear-gradient(135deg, #F59E0B 0%, #D97706 100%)',
            color: 'white',
            px: 3,
            py: 1,
            borderRadius: 999,
            fontSize: 13,
            fontWeight: 500,
            boxShadow: '0 4px 18px -4px rgba(0,0,0,0.3)',
            letterSpacing: 0.5,
          }}>
            Demo Mode · Fake data (add ?demo=1 to force)
          </Box>
        )}
        {/* Header */}
        <Box 
          sx={{ 
            animation: 'slideDown 0.8s ease-out',
            '@keyframes slideDown': {
              from: { opacity: 0, transform: 'translateY(-20px)' },
              to: { opacity: 1, transform: 'translateY(0)' },
            },
          }}
        >
          <FloatingCard depth={3} hover={false}>
            <AppBar 
              position="static" 
              elevation={0}
              sx={{ 
                background: 'rgba(255, 255, 255, 0.95)',
                backdropFilter: 'blur(10px)',
                color: 'text.primary',
                borderBottom: '1px solid rgba(0, 0, 0, 0.1)',
              }}
            >
              <Toolbar>
                <Typography 
                  variant="h6" 
                  sx={{ 
                    flexGrow: 1, 
                    fontWeight: 600,
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    backgroundClip: 'text',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                  }}
                >
                  Media-X Chat
                </Typography>
                
                <Box display="flex" alignItems="center" gap={2}>
                  <Badge 
                    color={isConnected ? 'success' : 'error'} 
                    variant="dot"
                  >
                    <Typography variant="body2" color="text.secondary">
                      {isConnected ? 'Online' : 'Offline'}
                    </Typography>
                  </Badge>
                  
                  <Typography variant="body2" color="text.secondary">
                    {user?.name || user?.phone}
                  </Typography>
                  
                  <IconButton 
                    color="inherit" 
                    onClick={logout}
                    sx={{
                      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                      color: 'white',
                      '&:hover': {
                        background: 'linear-gradient(135deg, #5a67d8 0%, #6b46c1 100%)',
                        transform: 'scale(1.05)',
                      },
                      transition: 'all 0.3s ease',
                    }}
                  >
                    <LogoutIcon />
                  </IconButton>
                </Box>
              </Toolbar>
            </AppBar>
          </FloatingCard>
        </Box>

        {/* Main Content */}
        <Box sx={{ flex: 1, p: 2, overflow: 'hidden' }}>
          <Grid container spacing={2} sx={{ height: '100%' }}>
            {/* Chat List */}
            <Grid item xs={12} md={4}>
              <Box 
                sx={{ 
                  animation: 'slideInLeft 1.0s ease-out',
                  '@keyframes slideInLeft': {
                    from: { opacity: 0, transform: 'translateX(-30px)' },
                    to: { opacity: 1, transform: 'translateX(0)' },
                  },
                }}
              >
                <FloatingCard depth={2} delay={0.3}>
                  <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                    <Box sx={{ p: 2, borderBottom: '1px solid rgba(0, 0, 0, 0.1)' }}>
                      <Typography 
                        variant="h6" 
                        sx={{ 
                          fontWeight: 600,
                          mb: 1,
                          color: 'text.primary' 
                        }}
                      >
                        Chats
                      </Typography>
                      <IconButton
                        sx={{
                          float: 'right',
                          background: 'rgba(102, 126, 234, 0.1)',
                          color: 'primary.main',
                          '&:hover': {
                            background: 'rgba(102, 126, 234, 0.2)',
                            transform: 'scale(1.1)',
                          },
                          transition: 'all 0.3s ease',
                        }}
                      >
                        <AddIcon />
                      </IconButton>
                    </Box>
                    
                    <List sx={{ flex: 1, overflow: 'auto', p: 0 }}>
                      {chats.map((chat, index) => (
                        <ListItem
                          key={chat.id}
                          button
                          selected={selectedChatId === chat.id}
                          onClick={() => handleChatSelect(chat.id)}
                          sx={{
                            borderRadius: 0,
                            '&.Mui-selected': {
                              background: 'linear-gradient(135deg, rgba(102, 126, 234, 0.1) 0%, rgba(118, 75, 162, 0.1) 100%)',
                              borderRight: '3px solid',
                              borderRightColor: 'primary.main',
                            },
                            '&:hover': {
                              background: 'rgba(102, 126, 234, 0.05)',
                            },
                            transition: 'all 0.3s ease',
                          }}
                        >
                          <ListItemAvatar>
                            <Avatar
                              sx={{
                                background: `linear-gradient(135deg, hsl(${index * 30}, 70%, 60%) 0%, hsl(${index * 30 + 60}, 70%, 70%) 100%)`,
                              }}
                            >
                              {chat.name.charAt(0).toUpperCase()}
                            </Avatar>
                          </ListItemAvatar>
                          <ListItemText
                            primary={
                              <Typography variant="subtitle1" sx={{ fontWeight: 500 }}>
                                {chat.name}
                              </Typography>
                            }
                            secondary={
                              <Typography variant="body2" color="text.secondary">
                                {chat.last_message?.content || 'No messages yet'}
                              </Typography>
                            }
                          />
                          {chat.unread_count && chat.unread_count > 0 && (
                            <Badge badgeContent={chat.unread_count} color="error" />
                          )}
                        </ListItem>
                      ))}
                      
                      {chats.length === 0 && (
                        <Box sx={{ p: 3, textAlign: 'center' }}>
                          <Typography variant="body2" color="text.secondary">
                            No chats available
                          </Typography>
                        </Box>
                      )}
                    </List>
                  </Box>
                </FloatingCard>
              </Box>
            </Grid>

            {/* Messages Area */}
            <Grid item xs={12} md={8}>
              <Box 
                sx={{ 
                  animation: 'slideInRight 1.2s ease-out',
                  '@keyframes slideInRight': {
                    from: { opacity: 0, transform: 'translateX(30px)' },
                    to: { opacity: 1, transform: 'translateX(0)' },
                  },
                }}
              >
                <FloatingCard depth={1} delay={0.6}>
                  <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                    {selectedChat ? (
                      <>
                        {/* Chat Header */}
                        <Box 
                          sx={{ 
                            p: 2, 
                            borderBottom: '1px solid rgba(0, 0, 0, 0.1)',
                            background: 'linear-gradient(135deg, rgba(102, 126, 234, 0.05) 0%, rgba(118, 75, 162, 0.05) 100%)',
                          }}
                        >
                          <Typography variant="h6" sx={{ fontWeight: 600 }}>
                            {selectedChat.name}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            {selectedChat.type === 'group' ? 'Group Chat' : 'Direct Message'}
                          </Typography>
                        </Box>

                        {/* Messages */}
                        <Box 
                          sx={{ 
                            flex: 1, 
                            overflow: 'auto', 
                            p: 2,
                            background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.8) 0%, rgba(248, 250, 252, 0.8) 100%)',
                          }}
                        >
                          {chatMessages.map((message) => (
                            <Box
                              key={message.id}
                              sx={{
                                display: 'flex',
                                justifyContent: message.sender_id === user?.id ? 'flex-end' : 'flex-start',
                                mb: 2,
                              }}
                            >
                              <Paper
                                sx={{
                                  p: 2,
                                  maxWidth: '70%',
                                  background: message.sender_id === user?.id
                                    ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
                                    : 'rgba(255, 255, 255, 0.9)',
                                  color: message.sender_id === user?.id ? 'white' : 'text.primary',
                                  borderRadius: 3,
                                  backdropFilter: 'blur(10px)',
                                  border: '1px solid rgba(255, 255, 255, 0.2)',
                                  animation: `messageSlide${message.sender_id === user?.id ? 'Right' : 'Left'} 0.3s ease-out`,
                                  '@keyframes messageSlideRight': {
                                    from: { transform: 'translateX(20px)', opacity: 0 },
                                    to: { transform: 'translateX(0)', opacity: 1 },
                                  },
                                  '@keyframes messageSlideLeft': {
                                    from: { transform: 'translateX(-20px)', opacity: 0 },
                                    to: { transform: 'translateX(0)', opacity: 1 },
                                  },
                                }}
                              >
                                <Typography variant="body1" sx={{ fontWeight: 400 }}>
                                  {message.content}
                                </Typography>
                                <Typography 
                                  variant="caption" 
                                  sx={{ 
                                    display: 'block', 
                                    mt: 1, 
                                    opacity: 0.7,
                                    fontSize: '0.75rem'
                                  }}
                                >
                                  {new Date(message.timestamp).toLocaleTimeString()}
                                </Typography>
                              </Paper>
                            </Box>
                          ))}
                          {/* Invisible div for scrolling to bottom */}
                          <div ref={messagesEndRef} />
                        </Box>

                        {/* Message Input */}
                        <Box 
                          sx={{ 
                            p: 2, 
                            borderTop: '1px solid rgba(0, 0, 0, 0.1)',
                            background: 'rgba(255, 255, 255, 0.9)',
                          }}
                        >
                          <Box sx={{ display: 'flex', gap: 1, alignItems: 'flex-end' }}>
                            <TextField
                              fullWidth
                              multiline
                              maxRows={4}
                              value={messageInput}
                              onChange={(e) => setMessageInput(e.target.value)}
                              onKeyPress={handleKeyPress}
                              placeholder="Type a message..."
                              variant="outlined"
                              size="small"
                              sx={{
                                '& .MuiOutlinedInput-root': {
                                  borderRadius: 3,
                                  background: 'rgba(255, 255, 255, 0.8)',
                                  '&:hover': {
                                    background: 'rgba(255, 255, 255, 0.9)',
                                  },
                                  '&.Mui-focused': {
                                    background: 'rgba(255, 255, 255, 1)',
                                  }
                                },
                              }}
                            />
                            <Button
                              variant="contained"
                              onClick={handleSendMessage}
                              disabled={!messageInput.trim()}
                              sx={{
                                minWidth: 'auto',
                                p: 1.5,
                                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                '&:hover': {
                                  background: 'linear-gradient(135deg, #5a67d8 0%, #6b46c1 100%)',
                                  transform: 'scale(1.05)',
                                },
                                '&:disabled': {
                                  background: 'rgba(0, 0, 0, 0.12)',
                                  color: 'rgba(0, 0, 0, 0.26)',
                                },
                                transition: 'all 0.3s ease',
                              }}
                            >
                              <SendIcon />
                            </Button>
                          </Box>
                        </Box>
                      </>
                    ) : (
                      <Box 
                        sx={{ 
                          flex: 1, 
                          display: 'flex', 
                          alignItems: 'center', 
                          justifyContent: 'center',
                          background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.8) 0%, rgba(248, 250, 252, 0.8) 100%)',
                        }}
                      >
                        <Typography 
                          variant="h6" 
                          color="text.secondary"
                          sx={{ 
                            textAlign: 'center',
                            fontWeight: 400,
                          }}
                        >
                          Select a chat to start messaging
                        </Typography>
                      </Box>
                    )}
                  </Box>
                </FloatingCard>
              </Box>
            </Grid>
          </Grid>
        </Box>
      </Box>
    </ParallaxBackground>
  )
}

export default ChatPage
