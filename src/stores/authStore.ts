import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { User, AuthState, LoginCredentials, RegisterCredentials } from '../types'
import { authApi } from '../services/api'
import toast from 'react-hot-toast'

interface AuthStore extends AuthState {
  login: (credentials: LoginCredentials) => Promise<void>
  register: (credentials: RegisterCredentials) => Promise<void>
  logout: () => void
  updateUser: (userData: Partial<User>) => void
  clearError: () => void
}

export const useAuthStore = create<AuthStore>()(persist(
  (set, get) => ({
    user: null,
    isAuthenticated: false,
    isLoading: false,
    error: null,

    login: async (credentials: LoginCredentials) => {
      set({ isLoading: true, error: null })
      try {
        const response = await authApi.login(credentials)
        const { user, token } = response.data
        
        // Store token in localStorage
        localStorage.setItem('token', token)
        
        set({ 
          user, 
          isAuthenticated: true, 
          isLoading: false,
          error: null 
        })
        
        toast.success('Welcome back!')
      } catch (error: any) {
        const errorMessage = error.response?.data?.message || 'Login failed'
        set({ 
          error: errorMessage, 
          isLoading: false,
          isAuthenticated: false,
          user: null 
        })
        toast.error(errorMessage)
        throw error
      }
    },

    register: async (credentials: RegisterCredentials) => {
      set({ isLoading: true, error: null })
      try {
        const response = await authApi.register(credentials)
        const { user, token } = response.data
        
        // Store token in localStorage
        localStorage.setItem('token', token)
        
        set({ 
          user, 
          isAuthenticated: true, 
          isLoading: false,
          error: null 
        })
        
        toast.success('Account created successfully!')
      } catch (error: any) {
        const errorMessage = error.response?.data?.message || 'Registration failed'
        set({ 
          error: errorMessage, 
          isLoading: false,
          isAuthenticated: false,
          user: null 
        })
        toast.error(errorMessage)
        throw error
      }
    },

    logout: () => {
      localStorage.removeItem('token')
      set({ 
        user: null, 
        isAuthenticated: false, 
        error: null 
      })
      toast.success('Logged out successfully')
    },

    updateUser: (userData: Partial<User>) => {
      const currentUser = get().user
      if (currentUser) {
        set({ 
          user: { ...currentUser, ...userData } 
        })
      }
    },

    clearError: () => {
      set({ error: null })
    },
  }),
  {
    name: 'auth-storage',
    partialize: (state) => ({ 
      user: state.user, 
      isAuthenticated: state.isAuthenticated 
    }),
  }
))