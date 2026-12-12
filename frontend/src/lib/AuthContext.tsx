import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { api, auth } from './api'

interface AdminUser {
  id: number
  email: string
  role: 'ADMIN'
}

interface AuthValue {
  user: AdminUser | null
  login: (email: string, password: string) => Promise<void>
  logout: () => void
}

const USER_KEY = 'fixit_user'
const AuthContext = createContext<AuthValue | null>(null)

function loadUser(): AdminUser | null {
  if (!auth.getToken()) return null
  try {
    return JSON.parse(localStorage.getItem(USER_KEY) ?? 'null')
  } catch {
    return null
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AdminUser | null>(loadUser)

  const logout = useCallback(() => {
    auth.clear()
    localStorage.removeItem(USER_KEY)
    setUser(null)
  }, [])

  // api.ts fires this when the server rejects our token (for example, it expired).
  useEffect(() => {
    window.addEventListener('fixit:unauthorized', logout)
    return () => window.removeEventListener('fixit:unauthorized', logout)
  }, [logout])

  const login = useCallback(async (email: string, password: string) => {
    const res = await api.login(email, password)
    auth.setToken(res.token)
    localStorage.setItem(USER_KEY, JSON.stringify(res.user))
    setUser(res.user)
  }, [])

  return <AuthContext.Provider value={{ user, login, logout }}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
