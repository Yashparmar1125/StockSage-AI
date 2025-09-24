'use client'

import React, { createContext, useContext, useEffect, useState } from 'react'

export interface User {
  id: string
  email: string
  name: string
  avatar?: string
  preferences: {
    theme: 'light' | 'dark' | 'system'
    notifications: boolean
    watchlist: string[]
    favoriteStocks: string[]
  }
  subscription: {
    plan: 'free' | 'premium' | 'pro'
    expiresAt?: string
  }
  createdAt: string
  lastLoginAt: string
}

interface AuthContextType {
  user: User | null
  isLoading: boolean
  isAuthenticated: boolean
  login: (email: string, password: string) => Promise<boolean>
  register: (email: string, password: string, name: string) => Promise<boolean>
  logout: () => void
  updateProfile: (updates: Partial<User>) => Promise<boolean>
  updatePreferences: (preferences: Partial<User['preferences']>) => Promise<boolean>
  addToWatchlist: (symbol: string) => Promise<boolean>
  removeFromWatchlist: (symbol: string) => Promise<boolean>
  addToFavorites: (symbol: string) => Promise<boolean>
  removeFromFavorites: (symbol: string) => Promise<boolean>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  // Load user from localStorage on mount
  useEffect(() => {
    const loadUser = () => {
      try {
        const savedUser = localStorage.getItem('stockSage_user')
        if (savedUser) {
          const userData = JSON.parse(savedUser)
          setUser(userData)
        }
      } catch (error) {
        console.error('Error loading user data:', error)
      } finally {
        setIsLoading(false)
      }
    }

    loadUser()
  }, [])

  // Save user to localStorage whenever user changes
  useEffect(() => {
    if (user) {
      localStorage.setItem('stockSage_user', JSON.stringify(user))
    } else {
      localStorage.removeItem('stockSage_user')
    }
  }, [user])

  const login = async (email: string, password: string): Promise<boolean> => {
    setIsLoading(true)
    try {
      // Simulate API call - replace with real authentication
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      // Mock user data - in real app, this would come from your backend
      const mockUser: User = {
        id: '1',
        email,
        name: email.split('@')[0],
        avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${email}`,
        preferences: {
          theme: 'system',
          notifications: true,
          watchlist: ['RELIANCE', 'TCS', 'HDFCBANK'],
          favoriteStocks: ['RELIANCE', 'TCS']
        },
        subscription: {
          plan: 'free'
        },
        createdAt: new Date().toISOString(),
        lastLoginAt: new Date().toISOString()
      }

      setUser(mockUser)
      return true
    } catch (error) {
      console.error('Login error:', error)
      return false
    } finally {
      setIsLoading(false)
    }
  }

  const register = async (email: string, password: string, name: string): Promise<boolean> => {
    setIsLoading(true)
    try {
      // Simulate API call - replace with real registration
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      // Mock user data
      const mockUser: User = {
        id: Date.now().toString(),
        email,
        name,
        avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${email}`,
        preferences: {
          theme: 'system',
          notifications: true,
          watchlist: [],
          favoriteStocks: []
        },
        subscription: {
          plan: 'free'
        },
        createdAt: new Date().toISOString(),
        lastLoginAt: new Date().toISOString()
      }

      setUser(mockUser)
      return true
    } catch (error) {
      console.error('Registration error:', error)
      return false
    } finally {
      setIsLoading(false)
    }
  }

  const logout = () => {
    setUser(null)
  }

  const updateProfile = async (updates: Partial<User>): Promise<boolean> => {
    if (!user) return false

    try {
      setUser(prev => prev ? { ...prev, ...updates } : null)
      return true
    } catch (error) {
      console.error('Profile update error:', error)
      return false
    }
  }

  const updatePreferences = async (preferences: Partial<User['preferences']>): Promise<boolean> => {
    if (!user) return false

    try {
      setUser(prev => prev ? {
        ...prev,
        preferences: { ...prev.preferences, ...preferences }
      } : null)
      return true
    } catch (error) {
      console.error('Preferences update error:', error)
      return false
    }
  }

  const addToWatchlist = async (symbol: string): Promise<boolean> => {
    if (!user) return false

    try {
      const updatedWatchlist = [...user.preferences.watchlist]
      if (!updatedWatchlist.includes(symbol)) {
        updatedWatchlist.push(symbol)
        await updatePreferences({ watchlist: updatedWatchlist })
      }
      return true
    } catch (error) {
      console.error('Add to watchlist error:', error)
      return false
    }
  }

  const removeFromWatchlist = async (symbol: string): Promise<boolean> => {
    if (!user) return false

    try {
      const updatedWatchlist = user.preferences.watchlist.filter(s => s !== symbol)
      await updatePreferences({ watchlist: updatedWatchlist })
      return true
    } catch (error) {
      console.error('Remove from watchlist error:', error)
      return false
    }
  }

  const addToFavorites = async (symbol: string): Promise<boolean> => {
    if (!user) return false

    try {
      const updatedFavorites = [...user.preferences.favoriteStocks]
      if (!updatedFavorites.includes(symbol)) {
        updatedFavorites.push(symbol)
        await updatePreferences({ favoriteStocks: updatedFavorites })
      }
      return true
    } catch (error) {
      console.error('Add to favorites error:', error)
      return false
    }
  }

  const removeFromFavorites = async (symbol: string): Promise<boolean> => {
    if (!user) return false

    try {
      const updatedFavorites = user.preferences.favoriteStocks.filter(s => s !== symbol)
      await updatePreferences({ favoriteStocks: updatedFavorites })
      return true
    } catch (error) {
      console.error('Remove from favorites error:', error)
      return false
    }
  }

  const value: AuthContextType = {
    user,
    isLoading,
    isAuthenticated: !!user,
    login,
    register,
    logout,
    updateProfile,
    updatePreferences,
    addToWatchlist,
    removeFromWatchlist,
    addToFavorites,
    removeFromFavorites
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
