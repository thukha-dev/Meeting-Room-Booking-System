/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { api, ApiError } from './api'
import type { AuthUser } from '../types/api'

const TOKEN_KEY = 'meeting-room-token'

interface AuthContextValue {
  token: string | null
  user: AuthUser | null
  loading: boolean
  login: (name: string, password: string) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem(TOKEN_KEY))
  const [user, setUser] = useState<AuthUser | null>(null)
  const [loading, setLoading] = useState<boolean>(Boolean(token))

  useEffect(() => {
    let cancelled = false

    async function hydrate() {
      if (!token) {
        setUser(null)
        setLoading(false)
        return
      }

      try {
        const me = await api.me(token)
        if (!cancelled) {
          setUser(me)
          setLoading(false)
        }
      } catch {
        if (!cancelled) {
          setToken(null)
          setUser(null)
          setLoading(false)
          localStorage.removeItem(TOKEN_KEY)
        }
      }
    }

    hydrate()

    return () => {
      cancelled = true
    }
  }, [token])

  const value = useMemo<AuthContextValue>(
    () => ({
      token,
      user,
      loading,
      login: async (name: string, password: string) => {
        const result = await api.login(name, password)
        setToken(result.token)
        setUser(result.user)
        setLoading(false)
        localStorage.setItem(TOKEN_KEY, result.token)
      },
      logout: () => {
        setToken(null)
        setUser(null)
        setLoading(false)
        localStorage.removeItem(TOKEN_KEY)
      },
    }),
    [loading, token, user],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}

export function getApiErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    return error.message
  }
  return 'Unexpected error'
}
