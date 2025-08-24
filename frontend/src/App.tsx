import { useState, useEffect } from 'react'
import { Box, CircularProgress, Typography, Fade } from '@mui/material'
import LoginPage from './pages/LoginPage'
import ChatPage from './pages/ChatPage'
import { useAuthStore } from './store/authStore'
import ParallaxBackground from './components/ParallaxBackground'
import FloatingCard from './components/FloatingCard'

function App() {
  const { isAuthenticated, setToken } = useAuthStore()
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Check for existing token in localStorage
    try {
      const token = localStorage.getItem('token')
      if (token) {
        setToken(token)
      }
    } catch (error) {
      console.error('Error loading token from localStorage:', error)
    } finally {
      // Add a small delay for better UX
      setTimeout(() => setLoading(false), 1000)
    }
  }, [setToken])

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
          <Fade in timeout={600}>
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
          </Fade>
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
      <Fade in timeout={800}>
        <Box sx={{ flex: 1 }}>
          {isAuthenticated ? <ChatPage /> : <LoginPage />}
        </Box>
      </Fade>
    </Box>
  )
}

export default App
