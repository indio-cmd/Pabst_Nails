import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { setAccessToken } from '../api/client.js'

const AuthContext = createContext(null)
const TOKEN_STORAGE_KEY = 'pabst-nails-admin-token'

function readStoredToken() {
  try {
    return window.sessionStorage.getItem(TOKEN_STORAGE_KEY)
  } catch {
    return null
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(readStoredToken)

  useEffect(() => {
    setAccessToken(token)
  }, [token])

  useEffect(() => {
    function handleExpiredToken() {
      window.sessionStorage.removeItem(TOKEN_STORAGE_KEY)
      setToken(null)
    }
    window.addEventListener('pabst-auth-expired', handleExpiredToken)
    return () => window.removeEventListener('pabst-auth-expired', handleExpiredToken)
  }, [])

  function login(accessToken) {
    window.sessionStorage.setItem(TOKEN_STORAGE_KEY, accessToken)
    setAccessToken(accessToken)
    setToken(accessToken)
  }

  function logout() {
    window.sessionStorage.removeItem(TOKEN_STORAGE_KEY)
    setAccessToken(null)
    setToken(null)
  }

  const value = useMemo(() => ({
    token,
    isAuthenticated: Boolean(token),
    login,
    logout,
  }), [token])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth deve ser usado dentro de AuthProvider')
  return context
}
