import React from 'react'
import { useAuthStore } from './store/authStore'
import { ThemeProvider } from './contexts/ThemeContext'
import SimpleLogin from './pages/SimpleLogin'
import SimpleChat from './pages/SimpleChat'
import './SimpleApp.css'
import './styles/darkmode.css'

function SimpleApp() {
  const { isAuthenticated } = useAuthStore()

  return (
    <ThemeProvider>
      <div className="simple-app">
        {isAuthenticated ? <SimpleChat /> : <SimpleLogin />}
      </div>
    </ThemeProvider>
  )
}

export default SimpleApp
