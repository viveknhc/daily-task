import React, { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { jwtDecode } from 'jwt-decode'

const AuthContext = createContext(undefined)

export function AuthProvider({ children }) {
  const [accessToken, setAccessToken] = useState(() => localStorage.getItem('accessToken'))

  useEffect(() => {
    if (!accessToken) return
    try {
      const decoded = jwtDecode(accessToken)
      if (decoded.exp * 1000 < Date.now()) {
        setAccessToken(null)
        localStorage.removeItem('accessToken')
      }
    } catch {
      setAccessToken(null)
      localStorage.removeItem('accessToken')
    }
  }, [accessToken])

  const value = useMemo(() => ({
    accessToken,
    isAuthenticated: Boolean(accessToken),
    login: (token) => {
      setAccessToken(token)
      localStorage.setItem('accessToken', token)
    },
    logout: () => {
      setAccessToken(null)
      localStorage.removeItem('accessToken')
    }
  }), [accessToken])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}

