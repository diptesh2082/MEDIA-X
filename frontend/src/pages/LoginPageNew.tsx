import { useState } from 'react'
import {
  Box,
  TextField,
  Button,
  Typography,
  Alert,
  Container,
  Fade,
  Avatar,
  LinearProgress,
} from '@mui/material'
import {
  Phone as PhoneIcon,
  Security as SecurityIcon,
  WhatsApp as WhatsAppIcon,
} from '@mui/icons-material'
import { useAuthStore } from '../store/authStore'
import { loginUser, verifyOTP } from '../services/api'
import ParallaxBackground from '../components/ParallaxBackground'
import FloatingCard from '../components/FloatingCard'

function LoginPage() {
  const [activeStep, setActiveStep] = useState(0)
  const [phone, setPhone] = useState('')
  const [otp, setOtp] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  
  const { setToken, setUser } = useAuthStore()

  const handleSendOTP = async () => {
    if (!phone.trim()) {
      setError('Please enter a valid phone number')
      return
    }

    setLoading(true)
    setError('')

    try {
      await loginUser(phone)
      setActiveStep(1)
    } catch (err: any) {
      setError(err.message || 'Failed to send OTP')
    } finally {
      setLoading(false)
    }
  }

  const handleVerifyOTP = async () => {
    if (!otp.trim()) {
      setError('Please enter the OTP')
      return
    }

    setLoading(true)
    setError('')

    try {
      const response = await verifyOTP(phone, otp)
      setToken(response.token)
      setUser({
        id: response.user.id,
        phone: response.user.phone,
        name: response.user.name,
      })
    } catch (err: any) {
      setError(err.message || 'Invalid OTP')
    } finally {
      setLoading(false)
    }
  }

  const handleKeyPress = (event: React.KeyboardEvent) => {
    if (event.key === 'Enter') {
      if (activeStep === 0) {
        handleSendOTP()
      } else {
        handleVerifyOTP()
      }
    }
  }

  return (
    <ParallaxBackground variant="primary">
      <Container maxWidth="sm" sx={{ py: 4 }}>
        {/* Floating Logo */}
        <Fade in timeout={1000}>
          <Box sx={{ textAlign: 'center', mb: 4 }}>
            <FloatingCard depth={3} delay={0.5}>
              <Box sx={{ p: 3 }}>
                <Avatar
                  sx={{
                    width: 100,
                    height: 100,
                    margin: '0 auto',
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    fontSize: '3rem',
                    mb: 2,
                  }}
                >
                  <WhatsAppIcon sx={{ fontSize: '3rem' }} />
                </Avatar>
                <Typography 
                  variant="h2" 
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
                  color="text.secondary" 
                  sx={{ fontWeight: 300 }}
                >
                  Connect • Chat • Share
                </Typography>
              </Box>
            </FloatingCard>
          </Box>
        </Fade>

        {/* Main Form Card */}
        <Fade in timeout={1200}>
          <FloatingCard depth={2} delay={1}>
            <Box sx={{ p: 4 }}>
              {loading && (
                <LinearProgress 
                  sx={{ 
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    borderRadius: '12px 12px 0 0',
                  }}
                />
              )}

              {/* Step Indicator */}
              <Box sx={{ display: 'flex', justifyContent: 'center', mb: 4 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Avatar
                    sx={{
                      width: 40,
                      height: 40,
                      background: activeStep >= 0 
                        ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
                        : 'rgba(0,0,0,0.12)',
                      transition: 'all 0.3s ease',
                    }}
                  >
                    <PhoneIcon />
                  </Avatar>
                  <Box
                    sx={{
                      width: 40,
                      height: 2,
                      background: activeStep >= 1 
                        ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
                        : 'rgba(0,0,0,0.12)',
                      transition: 'all 0.3s ease',
                    }}
                  />
                  <Avatar
                    sx={{
                      width: 40,
                      height: 40,
                      background: activeStep >= 1 
                        ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
                        : 'rgba(0,0,0,0.12)',
                      transition: 'all 0.3s ease',
                    }}
                  >
                    <SecurityIcon />
                  </Avatar>
                </Box>
              </Box>

              {/* Error Alert */}
              {error && (
                <Fade in timeout={300}>
                  <Alert 
                    severity="error" 
                    sx={{ 
                      mb: 3,
                      borderRadius: 2,
                      background: 'rgba(255, 76, 81, 0.1)',
                      border: '1px solid rgba(255, 76, 81, 0.2)',
                    }}
                  >
                    {error}
                  </Alert>
                </Fade>
              )}

              {/* Phone Number Step */}
              {activeStep === 0 ? (
                <Fade in timeout={600}>
                  <Box>
                    <Typography 
                      variant="h5" 
                      sx={{ 
                        textAlign: 'center',
                        mb: 3,
                        fontWeight: 600,
                        color: 'text.primary'
                      }}
                    >
                      Enter Your Phone Number
                    </Typography>
                    
                    <TextField
                      fullWidth
                      label="Phone Number"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      onKeyPress={handleKeyPress}
                      placeholder="+91 98765 43210"
                      helperText="Enter with country code (e.g., +91 for India) or 10-digit number"
                      variant="outlined"
                      sx={{ 
                        mb: 4,
                        '& .MuiOutlinedInput-root': {
                          borderRadius: 2,
                          background: 'rgba(255, 255, 255, 0.8)',
                          fontSize: '1.1rem',
                          '&:hover': {
                            background: 'rgba(255, 255, 255, 0.9)',
                          },
                          '&.Mui-focused': {
                            background: 'rgba(255, 255, 255, 1)',
                          }
                        },
                      }}
                      disabled={loading}
                    />
                    
                    <Button
                      fullWidth
                      variant="contained"
                      onClick={handleSendOTP}
                      disabled={loading || !phone.trim()}
                      size="large"
                      sx={{
                        py: 2,
                        fontSize: '1.1rem',
                        borderRadius: 2,
                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        '&:hover': {
                          background: 'linear-gradient(135deg, #5a67d8 0%, #6b46c1 100%)',
                          transform: 'translateY(-2px)',
                          boxShadow: '0 8px 25px rgba(102, 126, 234, 0.4)',
                        },
                        transition: 'all 0.3s ease',
                      }}
                    >
                      {loading ? 'Sending...' : 'Send OTP'}
                    </Button>
                  </Box>
                </Fade>
              ) : (
                /* OTP Verification Step */
                <Fade in timeout={600}>
                  <Box>
                    <Box sx={{ textAlign: 'center', mb: 4 }}>
                      <Avatar
                        sx={{
                          width: 80,
                          height: 80,
                          margin: '0 auto 16px',
                          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        }}
                      >
                        <SecurityIcon sx={{ fontSize: '2.5rem' }} />
                      </Avatar>
                      
                      <Typography variant="h5" sx={{ fontWeight: 600, mb: 2 }}>
                        Verify Your Phone
                      </Typography>
                      
                      <Typography variant="body1" color="text.secondary" sx={{ mb: 1 }}>
                        Enter the 6-digit code sent to
                      </Typography>
                      
                      <Typography 
                        variant="h6" 
                        sx={{ 
                          fontWeight: 600,
                          color: 'primary.main',
                        }}
                      >
                        {phone}
                      </Typography>
                    </Box>
                    
                    <TextField
                      fullWidth
                      label="Enter OTP"
                      value={otp}
                      onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      onKeyPress={handleKeyPress}
                      variant="outlined"
                      sx={{ 
                        mb: 4,
                        '& .MuiOutlinedInput-root': {
                          borderRadius: 2,
                          background: 'rgba(255, 255, 255, 0.8)',
                          fontSize: '2rem',
                          letterSpacing: '1rem',
                          textAlign: 'center',
                          '&:hover': {
                            background: 'rgba(255, 255, 255, 0.9)',
                          },
                          '&.Mui-focused': {
                            background: 'rgba(255, 255, 255, 1)',
                          }
                        },
                        '& .MuiOutlinedInput-input': {
                          textAlign: 'center',
                          padding: '20px 14px',
                        }
                      }}
                      disabled={loading}
                      inputProps={{ 
                        maxLength: 6,
                        style: { textAlign: 'center' }
                      }}
                      placeholder="000000"
                    />
                    
                    <Box sx={{ display: 'flex', gap: 2 }}>
                      <Button
                        variant="outlined"
                        onClick={() => {
                          setActiveStep(0)
                          setOtp('')
                          setError('')
                        }}
                        disabled={loading}
                        sx={{ 
                          flex: 1,
                          py: 2,
                          borderRadius: 2,
                          borderColor: 'rgba(102, 126, 234, 0.3)',
                          color: 'primary.main',
                          '&:hover': {
                            borderColor: 'primary.main',
                            background: 'rgba(102, 126, 234, 0.05)',
                          }
                        }}
                      >
                        Back
                      </Button>
                      
                      <Button
                        variant="contained"
                        onClick={handleVerifyOTP}
                        disabled={loading || otp.length !== 6}
                        sx={{ 
                          flex: 2,
                          py: 2,
                          fontSize: '1.1rem',
                          borderRadius: 2,
                          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                          '&:hover': {
                            background: 'linear-gradient(135deg, #5a67d8 0%, #6b46c1 100%)',
                            transform: 'translateY(-2px)',
                            boxShadow: '0 8px 25px rgba(102, 126, 234, 0.4)',
                          },
                          transition: 'all 0.3s ease',
                        }}
                      >
                        {loading ? 'Verifying...' : 'Verify & Continue'}
                      </Button>
                    </Box>
                  </Box>
                </Fade>
              )}
            </Box>
          </FloatingCard>
        </Fade>

        {/* Footer */}
        <Fade in timeout={1500}>
          <FloatingCard depth={1} delay={1.5}>
            <Box sx={{ p: 3, textAlign: 'center' }}>
              <Typography 
                variant="caption" 
                color="text.secondary" 
                sx={{ fontSize: '0.9rem' }}
              >
                By continuing, you agree to our Terms of Service and Privacy Policy
              </Typography>
            </Box>
          </FloatingCard>
        </Fade>
      </Container>
    </ParallaxBackground>
  )
}

export default LoginPage
