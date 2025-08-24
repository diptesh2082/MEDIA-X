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
      setToken: (token: string) => 
        set({ token, isAuthenticated: true }),
      setUser: (user) => 
        set({ user }),
      logout: () => 
        set({ 
          isAuthenticated: false, 
          token: null, 
          user: null 
        }),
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
