import { useState } from 'react'
import {
  Box,
  TextField,
  Button,
  Typography,
  Alert,
  Container,
  Avatar,
  LinearProgress,
  CircularProgress,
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
  const [step, setStep] = useState<'phone' | 'otp'>('phone')
  const [phone, setPhone] = useState('')
  const [otp, setOtp] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  
  const { setToken, setUser } = useAuthStore()

  const handleSendOTP = async () => {
    if (!phone) {
      setError('Please enter your phone number')
      return
    }

    setLoading(true)
    setError('')

    try {
      await loginUser(phone)
      setStep('otp')
    } catch (err: any) {
      setError(err.message || 'Failed to send OTP')
    } finally {
      setLoading(false)
    }
  }

  const handleVerifyOTP = async () => {
    if (!otp) {
      setError('Please enter the OTP')
      return
    }

    setLoading(true)
    setError('')

    try {
      const response = await verifyOTP(phone, otp)
      setToken(response.token)
      setUser(response.user)
    } catch (err: any) {
      setError(err.message || 'Invalid OTP')
    } finally {
      setLoading(false)
    }
  }

  return (
    <ParallaxBackground variant="primary">
      <Container maxWidth="sm">
        <Box
          sx={{
            minHeight: '100vh',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            py: 4,
          }}
        >
          {/* Hero Section */}
          <Box 
            sx={{ 
              textAlign: 'center', 
              mb: 4,
              animation: 'fadeInDown 1.0s ease-out',
              '@keyframes fadeInDown': {
                from: { opacity: 0, transform: 'translateY(-30px)' },
                to: { opacity: 1, transform: 'translateY(0)' },
              },
            }}
          >
            <FloatingCard depth={3} delay={0.2}>
              <Box sx={{ p: 4 }}>
                <Box
                  sx={{
                    display: 'flex',
                    justifyContent: 'center',
                    gap: 2,
                    mb: 3,
                  }}
                >
                  <Avatar
                    sx={{
                      bgcolor: 'primary.main',
                      width: 60,
                      height: 60,
                      background: 'linear-gradient(135deg, #25D366 0%, #128C7E 100%)',
                    }}
                  >
                    <WhatsAppIcon sx={{ fontSize: 30 }} />
                  </Avatar>
                  <Avatar
                    sx={{
                      bgcolor: 'secondary.main',
                      width: 60,
                      height: 60,
                      background: 'linear-gradient(135deg, #00B900 0%, #009900 100%)',
                    }}
                  >
                    <Typography sx={{ fontSize: 14, fontWeight: 'bold' }}>LINE</Typography>
                  </Avatar>
                  <Avatar
                    sx={{
                      bgcolor: 'success.main',
                      width: 60,
                      height: 60,
                      background: 'linear-gradient(135deg, #1AAD19 0%, #128807 100%)',
                    }}
                  >
                    <Typography sx={{ fontSize: 12, fontWeight: 'bold' }}>微信</Typography>
                  </Avatar>
                </Box>
                
                <Typography 
                  variant="h3" 
                  sx={{ 
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    backgroundClip: 'text',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    fontWeight: 800,
                    mb: 2,
                    letterSpacing: '-0.02em',
                  }}
                >
                  Media-X
                </Typography>
                
                <Typography 
                  variant="h6" 
                  sx={{ 
                    color: 'text.secondary',
                    fontWeight: 400,
                    mb: 1,
                  }}
                >
                  The Future of Social Communication
                </Typography>
                
                <Typography 
                  variant="body2" 
                  sx={{ 
                    color: 'text.secondary',
                    opacity: 0.8,
                    maxWidth: 400,
                    mx: 'auto',
                  }}
                >
                  Combining the best of WhatsApp, Line, and WeChat for the Indian market
                </Typography>
              </Box>
            </FloatingCard>
          </Box>

          {/* Login Form */}
          <Box 
            sx={{ 
              width: '100%',
              animation: 'fadeInUp 1.2s ease-out',
              '@keyframes fadeInUp': {
                from: { opacity: 0, transform: 'translateY(30px)' },
                to: { opacity: 1, transform: 'translateY(0)' },
              },
            }}
          >
            <FloatingCard depth={2} delay={0.5}>
              <Box sx={{ p: 4 }}>
                {step === 'phone' ? (
                  <Box 
                    sx={{ 
                      animation: 'slideIn 0.3s ease-out',
                      '@keyframes slideIn': {
                        from: { opacity: 0, transform: 'translateX(-20px)' },
                        to: { opacity: 1, transform: 'translateX(0)' },
                      },
                    }}
                  >
                    <Box sx={{ textAlign: 'center', mb: 3 }}>
                      <Avatar
                        sx={{
                          bgcolor: 'primary.main',
                          width: 56,
                          height: 56,
                          mx: 'auto',
                          mb: 2,
                          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        }}
                      >
                        <PhoneIcon />
                      </Avatar>
                      <Typography variant="h5" fontWeight={600} gutterBottom>
                        Welcome Back
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Enter your phone number to continue
                      </Typography>
                    </Box>

                    <Box component="form" onSubmit={(e) => { e.preventDefault(); handleSendOTP(); }}>
                      <TextField
                        fullWidth
                        label="Phone Number"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+91 98765 43210"
                        disabled={loading}
                        sx={{ mb: 2 }}
                        InputProps={{
                          startAdornment: <PhoneIcon sx={{ mr: 1, color: 'text.secondary' }} />,
                        }}
                      />

                      {error && (
                        <Alert severity="error" sx={{ mb: 2 }}>
                          {error}
                        </Alert>
                      )}

                      <Button
                        type="submit"
                        fullWidth
                        variant="contained"
                        size="large"
                        disabled={loading}
                        sx={{
                          py: 1.5,
                          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                          '&:hover': {
                            background: 'linear-gradient(135deg, #5a6fd8 0%, #6a4190 100%)',
                          },
                        }}
                      >
                        {loading ? <CircularProgress size={24} color="inherit" /> : 'Send OTP'}
                      </Button>
                    </Box>
                  </Box>
                ) : (
                  <Box 
                    sx={{ 
                      animation: 'slideIn 0.6s ease-out',
                      '@keyframes slideIn': {
                        from: { opacity: 0, transform: 'translateX(20px)' },
                        to: { opacity: 1, transform: 'translateX(0)' },
                      },
                    }}
                  >
                    <Box sx={{ textAlign: 'center', mb: 3 }}>
                      <Avatar
                        sx={{
                          bgcolor: 'secondary.main',
                          width: 56,
                          height: 56,
                          mx: 'auto',
                          mb: 2,
                          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        }}
                      >
                        <SecurityIcon />
                      </Avatar>
                      <Typography variant="h5" fontWeight={600} gutterBottom>
                        Verify OTP
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Enter the 6-digit code sent to {phone}
                      </Typography>
                    </Box>

                    <Box component="form" onSubmit={(e) => { e.preventDefault(); handleVerifyOTP(); }}>
                      <TextField
                        fullWidth
                        label="Enter OTP"
                        value={otp}
                        onChange={(e) => setOtp(e.target.value)}
                        placeholder="123456"
                        disabled={loading}
                        sx={{ mb: 2 }}
                        inputProps={{ maxLength: 6 }}
                      />

                      {error && (
                        <Alert severity="error" sx={{ mb: 2 }}>
                          {error}
                        </Alert>
                      )}

                      <Box sx={{ display: 'flex', gap: 2 }}>
                        <Button
                          fullWidth
                          variant="outlined"
                          onClick={() => setStep('phone')}
                          disabled={loading}
                          sx={{ py: 1.5 }}
                        >
                          Back
                        </Button>
                        <Button
                          type="submit"
                          fullWidth
                          variant="contained"
                          disabled={loading}
                          sx={{
                            py: 1.5,
                            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                            '&:hover': {
                              background: 'linear-gradient(135deg, #5a6fd8 0%, #6a4190 100%)',
                            },
                          }}
                        >
                          {loading ? <CircularProgress size={24} color="inherit" /> : 'Verify & Login'}
                        </Button>
                      </Box>
                    </Box>
                  </Box>
                )}
              </Box>
            </FloatingCard>
          </Box>

          {/* Footer */}
          <Box 
            sx={{ 
              mt: 4, 
              textAlign: 'center',
              animation: 'fadeIn 1.5s ease-out',
              '@keyframes fadeIn': {
                from: { opacity: 0 },
                to: { opacity: 1 },
              },
            }}
          >
            <FloatingCard depth={1} delay={1.0}>
              <Box sx={{ p: 3 }}>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  🚀 Features Coming Soon
                </Typography>
                <Box sx={{ display: 'flex', justifyContent: 'center', gap: 3, flexWrap: 'wrap' }}>
                  <Typography variant="caption" color="text.secondary">💬 Real-time Messaging</Typography>
                  <Typography variant="caption" color="text.secondary">💳 Digital Payments</Typography>
                  <Typography variant="caption" color="text.secondary">🎮 Mini-Games</Typography>
                  <Typography variant="caption" color="text.secondary">🌐 Regional Languages</Typography>
                </Box>
              </Box>
            </FloatingCard>
          </Box>

          {loading && (
            <LinearProgress 
              sx={{ 
                position: 'fixed', 
                top: 0, 
                left: 0, 
                right: 0, 
                zIndex: 9999,
                background: 'linear-gradient(90deg, #667eea 0%, #764ba2 100%)',
              }} 
            />
          )}
        </Box>
      </Container>
    </ParallaxBackground>
  )
}

export default LoginPage
