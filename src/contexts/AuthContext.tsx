import React, { createContext, useContext, useEffect, useState } from 'react'
import { db } from '../lib/firebaseConfig'
import { ref, get, update } from 'firebase/database'

export interface User {
  id: string
  unique_code: string
  name: string
  email: string
  role: string
  points: number
  last_login?: string
  created_at?: string
  is_active: boolean
}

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
    const storedUser = localStorage.getItem('volunteer_user')
    if (storedUser) setUser(JSON.parse(storedUser))
    setLoading(false)
  }, [])

  const login = async (uniqueCode: string) => {
    try {
      const userRef = ref(db, `Users/${uniqueCode}`)
      const snapshot = await get(userRef)
      if (snapshot.exists()) {
        const userData = snapshot.val() as User
        // Update last_login
        await update(userRef, { last_login: new Date().toISOString() })
        setUser(userData)
        localStorage.setItem('volunteer_user', JSON.stringify(userData))
        return { success: true }
      } else {
        return { success: false, error: 'Ongeldige unieke code' }
      }
    } catch (error) {
      console.error('Login error:', error)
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
  if (context === undefined) throw new Error('useAuth must be used within an AuthProvider')
  return context
}