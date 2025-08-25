import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { User } from '../types'

interface AuthState {
  isAuthenticated: boolean
  token: string | null
  user: User | null
  setToken: (token: string) => void
  setUser: (user: User | null) => void
  logout: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      isAuthenticated: false,
      token: null,
      user: null,
      setToken: (token: string) => {
        console.log('🔑 [AuthStore] Setting token:', token.substring(0, 20) + '...')
        // Store in localStorage first for API compatibility
        localStorage.setItem('token', token)
        console.log('✅ [AuthStore] Token saved to localStorage')
        set({ token, isAuthenticated: true })
        console.log('✅ [AuthStore] Auth state updated')
      },
      setUser: (user) => 
        set({ user }),
      logout: () => {
        // Clear from localStorage
        localStorage.removeItem('token')
        set({ 
          isAuthenticated: false, 
          token: null, 
          user: null 
        })
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({ 
        token: state.token, 
        user: state.user,
        isAuthenticated: state.isAuthenticated 
      }),
    }
  )
)
