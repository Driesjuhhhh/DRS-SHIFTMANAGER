import React, { createContext, useContext, useEffect, useState } from 'react'
import { supabase, User } from '../lib/supabase'

interface AuthContextType {
  user: User | null
  loading: boolean
  login: (uniqueCode: string) => Promise<{ success: boolean; error?: string }>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Check if user is logged in from localStorage
    const storedUser = localStorage.getItem('volunteer_user')
    if (storedUser) {
      setUser(JSON.parse(storedUser))
    }
    setLoading(false)
  }, [])

  const login = async (uniqueCode: string): Promise<{ success: boolean; error?: string }> => {
    try {
      // For demo purposes, we'll use mock data
      // In production, this would query Supabase
      const mockUsers: User[] = [
        {
          id: '1',
          unique_code: 'ADMIN001',
          name: 'Sarah Administrator',
          email: 'admin@example.com',
          role: 'admin',
          points: 0,
          last_login: new Date().toISOString(),
          created_at: '2024-01-01T00:00:00Z',
          is_active: true
        },
        {
          id: '2',
          unique_code: 'BOARD001',
          name: 'John van der Berg',
          email: 'john@example.com',
          role: 'board',
          points: 0,
          last_login: new Date().toISOString(),
          created_at: '2024-01-01T00:00:00Z',
          is_active: true
        },
        {
          id: '3',
          unique_code: 'VOL001',
          name: 'Emma de Vries',
          email: 'emma@example.com',
          role: 'volunteer',
          points: 24,
          last_login: new Date().toISOString(),
          created_at: '2024-01-15T00:00:00Z',
          is_active: true
        },
        {
          id: '4',
          unique_code: 'VOL002',
          name: 'Pieter Jansen',
          email: 'pieter@example.com',
          role: 'volunteer',
          points: 18,
          last_login: new Date().toISOString(),
          created_at: '2024-02-01T00:00:00Z',
          is_active: true
        }
      ]

      const foundUser = mockUsers.find(u => u.unique_code === uniqueCode)
      
      if (foundUser) {
        foundUser.last_login = new Date().toISOString()
        setUser(foundUser)
        localStorage.setItem('volunteer_user', JSON.stringify(foundUser))
        return { success: true }
      } else {
        return { success: false, error: 'Ongeldige unieke code' }
      }
    } catch (error) {
      return { success: false, error: 'Inloggen mislukt' }
    }
  }

  const logout = async () => {
    setUser(null)
    localStorage.removeItem('volunteer_user')
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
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