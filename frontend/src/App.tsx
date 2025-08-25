import { useState, useEffect } from 'react'
import { Box, CircularProgress, Typography } from '@mui/material'
import LoginPage from './pages/LoginPage'
import ChatPage from './pages/ChatPage'
import { useAuthStore } from './store/authStore'
import ParallaxBackground from './components/ParallaxBackground'
import FloatingCard from './components/FloatingCard'

function App() {
  const { isAuthenticated, setToken, setUser } = useAuthStore()
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Check for demo mode first
    if (typeof window !== 'undefined' && /[?&]demo=1/i.test(window.location.search)) {
      console.log('🧪 Demo mode detected - auto-authenticating')
      setToken('demo-token-12345')
      setUser({ id: 'demo-user-id', phone: '+91-demo', name: 'Demo User' })
      setTimeout(() => setLoading(false), 500)
      return
    }
    
    // Check for existing token in localStorage or persist storage
    try {
      let token = localStorage.getItem('token')
      
      // If not in localStorage, check Zustand persist storage
      if (!token) {
        const authStorage = localStorage.getItem('auth-storage')
        if (authStorage) {
          const parsed = JSON.parse(authStorage)
          token = parsed.state?.token || parsed.token
          
          // If found in persist storage, restore to localStorage
          if (token) {
            localStorage.setItem('token', token)
            setToken(token)
          }
        }
      } else {
        // Token exists in localStorage, make sure auth store is updated
        setToken(token)
      }
    } catch (error) {
      console.error('Error loading token:', error)
    } finally {
      // Add a small delay for better UX
      setTimeout(() => setLoading(false), 1000)
    }
  }, [setToken, setUser])

  if (loading) {
    return (
      <ParallaxBackground variant="primary">
        <Box
          sx={{
            width: '100vw',
            height: '100vh',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            position: 'fixed',
            top: 0,
            left: 0,
          }}
        >
          <Box 
            sx={{ 
              animation: 'fadeIn 0.6s ease-out',
              '@keyframes fadeIn': {
                from: { opacity: 0, transform: 'translateY(20px)' },
                to: { opacity: 1, transform: 'translateY(0)' },
              },
            }}
          >
            <FloatingCard depth={3} delay={0.5}>
              <Box sx={{ p: 4, textAlign: 'center' }}>
                <Box
                  sx={{
                    width: 100,
                    height: 100,
                    borderRadius: '50%',
                    background: 'linear-gradient(135deg, rgba(102, 126, 234, 0.1) 0%, rgba(118, 75, 162, 0.1) 100%)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    mb: 3,
                    margin: '0 auto 24px',
                    border: '2px solid rgba(102, 126, 234, 0.2)',
                  }}
                >
                  <CircularProgress 
                    size={50} 
                    thickness={4}
                    sx={{ 
                      color: 'primary.main',
                      '& .MuiCircularProgress-circle': {
                        strokeLinecap: 'round',
                      }
                    }} 
                  />
                </Box>
                <Typography 
                  variant="h4" 
                  sx={{ 
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    backgroundClip: 'text',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    fontWeight: 800,
                    mb: 1,
                  }}
                >
                  Media-X
                </Typography>
                <Typography 
                  variant="h6" 
                  sx={{ 
                    color: 'text.secondary',
                    fontWeight: 300,
                  }}
                >
                  Loading your experience...
                </Typography>
              </Box>
            </FloatingCard>
          </Box>
        </Box>
      </ParallaxBackground>
    )
  }

  return (
    <Box
      sx={{
        width: '100%',
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <Box 
        sx={{ 
          flex: 1,
          animation: 'slideIn 0.8s ease-out',
          '@keyframes slideIn': {
            from: { opacity: 0, transform: 'translateY(30px)' },
            to: { opacity: 1, transform: 'translateY(0)' },
          },
        }}
      >
        {isAuthenticated ? <ChatPage /> : <LoginPage />}
      </Box>
    </Box>
  )
}

export default App
