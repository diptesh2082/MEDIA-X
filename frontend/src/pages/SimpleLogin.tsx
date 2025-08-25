import React, { useState } from 'react'
import { useAuthStore } from '../store/authStore'
import { loginUser, verifyOTP } from '../services/api'
import DarkModeToggle from '../components/DarkModeToggle'
import './SimpleLogin.css'

const SimpleLogin = () => {
  const [phone, setPhone] = useState('')
  const [otp, setOtp] = useState('')
  const [step, setStep] = useState<'phone' | 'otp'>('phone')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  
  const { setToken, setUser } = useAuthStore()

  const handlePhoneSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!phone) return
    
    setLoading(true)
    setError('')
    
    try {
      await loginUser(phone)
      setStep('otp')
    } catch (err: any) {
      setError(err.message || 'Failed to send OTP')
    }
    
    setLoading(false)
  }

  const handleOTPSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!otp) return
    
    setLoading(true)
    setError('')
    
    try {
      const response = await verifyOTP(phone, otp)
      setToken(response.token)
      setUser(response.user)
    } catch (err: any) {
      setError(err.message || 'Invalid OTP')
    }
    
    setLoading(false)
  }

  const handleDemoLogin = () => {
    setToken('demo-token')
    setUser({ id: 'demo', phone: '+919876543210', name: 'Demo User' })
  }

  return (
    <div className="simple-login">
      <div className="login-theme-toggle">
        <DarkModeToggle />
      </div>
      <div className="login-container">
        <div className="login-header">
          <h1>Media-X</h1>
          <p>Simple & Clean Chat App</p>
        </div>

        {step === 'phone' ? (
          <form onSubmit={handlePhoneSubmit} className="login-form">
            <h2>Enter Phone Number</h2>
            <input
              type="tel"
              placeholder="+91 9876543210"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="input-field"
              disabled={loading}
            />
            <button type="submit" className="btn-primary" disabled={loading || !phone}>
              {loading ? 'Sending...' : 'Send OTP'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleOTPSubmit} className="login-form">
            <h2>Enter OTP</h2>
            <p>OTP sent to {phone}</p>
            <input
              type="text"
              placeholder="123456"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              className="input-field"
              disabled={loading}
              maxLength={6}
            />
            <button type="submit" className="btn-primary" disabled={loading || !otp}>
              {loading ? 'Verifying...' : 'Verify OTP'}
            </button>
            <button 
              type="button" 
              onClick={() => setStep('phone')} 
              className="btn-secondary"
            >
              Back
            </button>
          </form>
        )}

        {error && <div className="error-message">{error}</div>}

        <div className="demo-section">
          <button onClick={handleDemoLogin} className="btn-demo">
            🚀 Try Demo Mode
          </button>
        </div>
      </div>
    </div>
  )
}

export default SimpleLogin
